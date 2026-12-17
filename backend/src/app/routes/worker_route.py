from fastapi import APIRouter, Request

router = APIRouter()

@router.post('/pause-worker')
def pause_worker(request: Request):
    request.app.state.worker.pause_thread()

    return {"status": "pause"}

@router.post('/resume-worker')
def resume_worker(request: Request):
    request.app.state.worker.resume_thread()

    return {"status": "resume"}

@router.post('/stop-worker')
def stop_worker(request: Request):
    request.app.state.worker.stop_thread()

    return {"status": "stop"}

@router.get('/worker-status')
def worker_status(request: Request):
    worker = request.app.state.worker

    return {
        "running": worker.is_thread_running(),
        "alive": worker.is_thread_alive()
    }