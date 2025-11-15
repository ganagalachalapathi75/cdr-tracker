import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  Popup,
} from "react-leaflet";
import L from "leaflet";

const BACKEND_URL = "http://localhost:8000";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function TrackMap({ deviceId }) {
  const [points, setPoints] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const loadTrack = async () => {
      setStatus("Loading...");
      try {
        const res = await fetch(`${BACKEND_URL}/track/${deviceId}`);
        const data = await res.json();
        setPoints(data);
        setStatus(`Loaded ${data.length} points.`);
      } catch (err) {
        setStatus(`Error: ${err.message}`);
      }
    };

    if (deviceId) {
      loadTrack();
    }
  }, [deviceId]);

  if (!deviceId) return null;

  if (points.length === 0) {
    return (
      <div style={{ padding: "1rem" }}>
        <h3>Track for: {deviceId}</h3>
        <p>{status || "No data yet."}</p>
      </div>
    );
  }

  const positions = points.map((p) => [p.lat, p.lon]);
  const center = positions[Math.floor(positions.length / 2)];

  return (
    <div style={{ height: "100%", width: "100%" }}>
      <div
        style={{
          position: "absolute",
          zIndex: 1000,
          background: "white",
          padding: "4px 8px",
          margin: "8px",
          borderRadius: "4px",
          boxShadow: "0 0 4px rgba(0,0,0,0.3)",
          fontSize: "0.85rem",
        }}
      >
        <b>Device:</b> {deviceId} &nbsp;|&nbsp; {status}
      </div>

      <MapContainer
        center={center}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Polyline positions={positions} />

        {points.map((p, idx) => (
          <Marker key={idx} position={[p.lat, p.lon]}>
            <Popup>
              <div>
                <div>
                  <b>Time:</b> {p.timestamp}
                </div>
                {p.azimuth !== null && (
                  <div>
                    <b>Azimuth:</b> {p.azimuth}°
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
