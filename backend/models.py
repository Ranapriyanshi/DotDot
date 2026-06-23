from pydantic import BaseModel, Field
from typing import Literal

ShapeType = Literal["heart", "circle", "infinity", "star", "triangle", "square"]

class GenerateRouteRequest(BaseModel):
    lat: float = Field(..., ge=-90, le=90)
    lng: float = Field(..., ge=-180, le=180)
    distance_km: float = Field(..., gt=0, le=50)
    shape: ShapeType

class GenerateRouteResponse(BaseModel):
    coordinates: list[list[float]]  # [[lng, lat], ...]
    distance_km: float
    shape: ShapeType
