import time

from contextlib import asynccontextmanager
from threading import Thread

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import router

from app.core.camera import Camera
from app.core.eyes_detector import EyesDetector
from app.core.blinks_analyzer import BlinksAnalyzer
from app.core.morse_decoder import MorseDecoder

def main(app: FastAPI):
    camera = app.state.camera
    eyes_detector = app.state.eyes_detector
    blinks_analyzer = app.state.blinks_analyzer
    morse_decoder = app.state.morse_decoder

    try:
        while True:
            if not camera.get_is_camera_enabled():
                time.sleep(0.1)

                continue

            face_landmarks = eyes_detector.get_face_landmarks()
            timestamp_ms = camera.get_timestamp_ms()

            morse = blinks_analyzer.analyze_blink(
                face_landmarks,
                timestamp_ms
            )

            if morse is not None:
                morse_decoder.set_morse(morse)
                morse_decoder.update_morse_buffer(morse)
                morse_decoder.update_possible_characters()
    finally:
        print()

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.camera = Camera()
    app.state.eyes_detector = EyesDetector()
    app.state.blinks_analyzer = BlinksAnalyzer()
    app.state.morse_decoder = MorseDecoder()

    # Start up
    main_thread = Thread(target=main, args=(app,), daemon=True)
    main_thread.start()

    yield

    # Shut down

app = FastAPI(
    title="Blinking Morse Code API",
    description="API for detecting facial landmarks and Morse code processing.",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(router)

@app.get("/")
async def root():
    return {
        "message": "Backend is online."
    }