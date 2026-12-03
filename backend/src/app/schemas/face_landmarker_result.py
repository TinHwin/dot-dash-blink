from typing import Optional
from pydantic import BaseModel

class NormalizedLandmark(BaseModel):
    x: float
    y: float
    z: float
    visibility: Optional[float] = None
    presence: Optional[float] = None

class Category(BaseModel):
    score: float
    index: int
    categoryName: str
    displayName: str

class FaceLandmarkerResult(BaseModel):
    timestampMS: float
    faceLandmarks: list[list[NormalizedLandmark]]
    faceBlendshapes: Optional[list[list[Category]]] = None