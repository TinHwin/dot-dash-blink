from fastapi import APIRouter, Body, Request

router = APIRouter()

@router.post('/time-unit-ms')
async def create_time_unit_ms(time_unit_ms: int = Body(...)):
    return {"message": time_unit_ms}

@router.post('/reset-morse-buffer')
async def reset_morse_buffer(request: Request):
    request.app.state.morse_decoder.reset_morse_buffer()

    return {"message": "Reset Morse Buffer"}

@router.post('/reset-morse-code-and-plain-text')
async def reset_morse_code_and_plain_text(request: Request):
    request.app.state.morse_decoder.reset_morse_code_and_plain_text()

    return {"message": "Reset Morse Code and Plain Text"}

@router.get('/morse-result')
async def get_morse_result(request: Request):
    return {
        "morse": request.app.state.morse_decoder.get_morse(),
        "morseBuffer": request.app.state.morse_decoder.get_morse_buffer(),
        "possibleCharacters": request.app.state.morse_decoder.update_possible_characters(),
        "morseCode": request.app.state.morse_decoder.get_morse_code(),
        "plainText": request.app.state.morse_decoder.get_plain_text()
    }