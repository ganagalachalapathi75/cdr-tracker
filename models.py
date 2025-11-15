from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class CellQuery(BaseModel):
    mcc: int
    mnc: int
    lac: int
    cell_id: int


class LocationPoint(BaseModel):
    device_id: str
    timestamp: datetime
    latitude: float
    longitude: float
    azimuth: Optional[int] = None
