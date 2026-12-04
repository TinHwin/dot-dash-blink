from fastapi import APIRouter, Body, Request

router = APIRouter()

@router.post('/dot-duration')
async def create_dot_duration(time_unit_ms: int = Body(...)):
    return {"message": time_unit_ms}

@router.get('/morse-result')
async def get_morse_result(request: Request):
    return {
        "morseCode": request.app.state.morse_decoder.get_morse_buffer(),
        "decodedText": request.app.state.morse_decoder.get_decoded_str()
    }