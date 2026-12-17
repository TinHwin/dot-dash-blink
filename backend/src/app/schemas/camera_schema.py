from pydantic import BaseModel
from typing import Optional

class IsCameraEnabled(BaseModel):
    is_camera_enabled: bool