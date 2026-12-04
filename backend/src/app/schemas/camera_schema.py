from typing import Optional
from pydantic import BaseModel

class IsCameraEnabled(BaseModel):
    isCameraEnabled: bool