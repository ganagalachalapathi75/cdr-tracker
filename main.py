from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from datetime import datetime

import pandas as pd

from database import get_connection, init_db
from models import CellQuery, LocationPoint

app = FastAPI(title="CDR Tracker")

# CORS so frontend (different port) can call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # in production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    init_db()


@app.post("/lookup_cell")
def lookup_cell(q: CellQuery):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT latitude, longitude, azimuth
        FROM cell_towers
        WHERE mcc=%s AND mnc=%s AND lac=%s AND cell_id=%s
        ",
        (q.mcc, q.mnc, q.lac, q.cell_id),
    )
    row = cur.fetchone()
    cur.close()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Cell not found")

    lat, lon, azimuth = row
    return {"lat": lat, "lon": lon, "azimuth": azimuth}


@app.post("/log_point")
def log_point(point: LocationPoint):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO device_location_logs (device_id, timestamp, latitude, longitude, azimuth)
        VALUES (%s, %s, %s, %s, %s)
        ",
        (point.device_id, point.timestamp, point.latitude, point.longitude, point.azimuth),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"status": "ok"}


@app.get("/track/{device_id}")
def get_track(device_id: str):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT timestamp, latitude, longitude, azimuth
        FROM device_location_logs
        WHERE device_id=%s
        ORDER BY timestamp
        ",
        (device_id,),
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()

    result = [
        {
            "timestamp": r[0].isoformat(),
            "lat": r[1],
            "lon": r[2],
            "azimuth": r[3],
        }
        for r in rows
    ]
    return result


@app.post("/upload_cdr")
async def upload_cdr(
    device_id: str = Form(...),
    file: UploadFile = File(...)
):
    """
    Upload CSV/Excel with columns:
    timestamp, mcc, mnc, lac, cell_id
    """
    contents = await file.read()
    try:
        if file.filename.endswith(".csv"):
            from io import StringIO
            df = pd.read_csv(StringIO(contents.decode("utf-8")))
        else:
            from io import BytesIO
            df = pd.read_excel(BytesIO(contents))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Cannot read file: {e}")

    required_cols = {"timestamp", "mcc", "mnc", "lac", "cell_id"}
    if not required_cols.issubset(set(df.columns)):
        raise HTTPException(
            status_code=400,
            detail=f"File must contain columns: {', '.join(required_cols)}",
        )

    conn = get_connection()
    cur = conn.cursor()

    tower_cache = {}
    inserted = 0

    for _, row in df.iterrows():
        try:
            ts_raw = row["timestamp"]
            if isinstance(ts_raw, str):
                ts = datetime.fromisoformat(ts_raw)
            else:
                ts = pd.to_datetime(ts_raw).to_pydatetime()

            mcc = int(row["mcc"])
            mnc = int(row["mnc"])
            lac = int(row["lac"])
            cid = int(row["cell_id"])

            key = (mcc, mnc, lac, cid)

            if key not in tower_cache:
                cur.execute(
                    """
                    SELECT latitude, longitude, azimuth
                    FROM cell_towers
                    WHERE mcc=%s AND mnc=%s AND lac=%s AND cell_id=%s
                    ",
                    (mcc, mnc, lac, cid),
                )
                tower_row = cur.fetchone()
                if not tower_row:
                    continue
                tower_cache[key] = tower_row

            lat, lon, azimuth = tower_cache[key]

            cur.execute(
                """
                INSERT INTO device_location_logs (device_id, timestamp, latitude, longitude, azimuth)
                VALUES (%s, %s, %s, %s, %s)
                ",
                (device_id, ts, lat, lon, azimuth),
            )
            inserted += 1

        except Exception:
            continue

    conn.commit()
    cur.close()
    conn.close()

    return {"status": "ok", "inserted": inserted}
