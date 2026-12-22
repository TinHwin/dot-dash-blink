from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()

@router.websocket("/eye-state")
async def eye_state_websocket(websocket: WebSocket):
    await websocket.accept()

    try:
        while True:
            data = await websocket.receive_json()

            websocket.app.state.blinks_analyzer.set_eye_state(data["eye_state"])
            websocket.app.state.blinks_analyzer.set_eye_state_duration_ms(data["eye_state_duration_ms"])
            
            current_morse = websocket.app.state.blinks_analyzer.analyze_blink()

            if current_morse is not None:
                print(current_morse)
                websocket.app.state.morse_decoder.set_current_morse(current_morse)
                websocket.app.state.morse_decoder.update_morse_buffer(current_morse)
                websocket.app.state.morse_decoder.update_possible_characters()

            await websocket.send_json({
                "currentMorse": websocket.app.state.morse_decoder.get_current_morse(),
                "morseBuffer": websocket.app.state.morse_decoder.get_morse_buffer(),
                "possibleCharacters": websocket.app.state.morse_decoder.get_possible_characters(),
                "morseCode": websocket.app.state.morse_decoder.get_morse_code(),
                "plainText": websocket.app.state.morse_decoder.get_plain_text()
            })
    except WebSocketDisconnect:
        print("Websocket disconnected")