from fastapi import APIRouter, Body

router = APIRouter()

@router.post('/dot-duration')
async def create_dot_duration(time_unit_ms: int = Body(...)):
    return {"message": time_unit_ms}