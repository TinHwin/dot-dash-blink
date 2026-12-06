from fastapi import APIRouter, Body, Request

router = APIRouter()

@router.post('/dot-duration')
async def create_dot_duration(time_unit_ms: int = Body(...)):
    return {"message": time_unit_ms}

@router.get('/morse-result')
async def get_morse_result(request: Request):
    return {
        "morseBuffer": request.app.state.morse_decoder.get_morse_buffer(),
        "possibleCharacters": request.app.state.morse_decoder.update_possible_characters(),
        "morseCode": request.app.state.morse_decoder.get_morse_code(),
        "plainText": request.app.state.morse_decoder.get_plain_text()
    }