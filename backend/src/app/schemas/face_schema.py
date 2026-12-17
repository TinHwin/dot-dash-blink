from pydantic import BaseModel
from typing import Optional

class NormalizedLandmark(BaseModel):
    x: Optional[float] = None
    y: Optional[float] = None
    z: Optional[float] = None
    visibility: Optional[float] = None
    presence: Optional[float] = None
    name: Optional[str] = None

class Category(BaseModel):
    index: Optional[int] = None
    score: Optional[float] = None
    display_name: Optional[str] = None
    category_name: Optional[str] = None

class FaceBlendshape(BaseModel):
    categories: Optional[list[Category]] = None
    head_index: Optional[int] = None
    head_name: Optional[str] = None

class FaceLandmarkerResult(BaseModel):
    timestamp_ms: float
    face_landmarks: list[list[NormalizedLandmark]]
    face_blendshapes: list[FaceBlendshape]