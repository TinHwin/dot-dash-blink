from fastapi import APIRouter, Body, Request

router = APIRouter()

@router.post("/reset-morse-buffer")
async def reset_morse_buffer(request: Request):
    request.app.state.morse_decoder.reset_morse_buffer()

    morse_buffer = request.app.state.morse_decoder.get_morse_buffer()

    return {
        "message": "Reset morse buffer successfully",
        "morseBuffer": morse_buffer    
    }

@router.post("/reset-morse-code-and-plain-text")
async def reset_morse_code_and_plain_text(request: Request):
    request.app.state.morse_decoder.reset_morse_code_and_plain_text()

    morse_code = request.app.state.morse_decoder.get_morse_code()
    plain_text = request.app.state.morse_decoder.get_plain_text()

    return {
        "message": "Reset morse code and plain text successfully",
        "morseCode": morse_code,
        "plainText": plain_text
    }

@router.post("/time-unit-ms")
async def set_time_unit_ms(request: Request, time_unit_ms: int = Body(...)):
    request.app.state.blinks_analyzer.set_time_unit_ms(time_unit_ms)
    
    return {"message": time_unit_ms}