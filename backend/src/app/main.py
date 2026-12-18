import time
import asyncio

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from threading import Thread

from src.app.core.blinks_analyzer import BlinksAnalyzer
from src.app.core.camera import Camera
from src.app.core.eyes_detector import EyesDetector
from src.app.core.morse_decoder import MorseDecoder
from src.app.core.worker import Worker

from src.app.routes.router import router

def main(app: FastAPI, run_event, stop_event):
    blinks_analyzer = app.state.blinks_analyzer
    camera = app.state.camera
    eyes_detector = app.state.eyes_detector
    morse_decoder = app.state.morse_decoder

    try:
        while not stop_event.is_set():
            run_event.wait()

            if stop_event.is_set():
                break
            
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
    app.state.blinks_analyzer = BlinksAnalyzer()
    app.state.camera = Camera()
    app.state.eyes_detector = EyesDetector()
    app.state.morse_decoder = MorseDecoder()

    app.state.worker = Worker(app, main)
    app.state.worker.start_thread()

    try:
        yield
    finally:
        await asyncio.to_thread(app.state.worker.stop_thread())

app = FastAPI(
    title="Dot Dash Blink API",
    description="API for detecting facial landmarks and Morse code processing.",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173",
                   "https://dot-dash-blink-frontend.onrender.com"],
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(router)

@app.get("/")
async def root():
    return {
        "message": "Python backend is online."
    }