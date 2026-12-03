import {
    useEffect,
    useRef,
    useState
} from 'react';

import { TextareaAutosize } from '@mui/material';

import {
    DrawingUtils,
    FaceLandmarker,
    FilesetResolver
} from '@mediapipe/tasks-vision';

function Camera() {
    // Display camera live feed
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    const faceLandmarkerRef = useRef(null);

    const drawingUtilsRef = useRef(null);

    const lastVideoTimeRef = useRef(-1);
    const animationFrameRef = useRef(null);

    // Contain camera live feed
    const [mediaStream, setMediaStream] = useState(null);
    const [isCameraEnabled, setIsCameraEnabled] = useState(false);
    const [isCameraLoading, setIsCameraLoading] = useState(false);

    const [faceResults, setFaceResults] = useState(null);

    const sendFaceLandmarks = async (faceLandmarksResult, timestampMS) => {
        try {
            console.log(faceLandmarksResult)
            const response = await fetch(
                "http://localhost:8000/face/face-landmarker-result",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        timestampMS: timestampMS,
                        faceLandmarks: faceLandmarksResult.faceLandmarks,
                        faceBlendshapes: faceLandmarksResult.faceBlendshapes?.map(
                            faceBlendshape => faceBlendshape.faceBlendshapes?.map(
                                faceBlendshape => faceBlendshape.categories
                            ) ?? []
                        )
                    })
                }
            )

            console.log("HTTP Status:", response.status);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(JSON.stringify(data));
            }

            console.log("FastAPI response:", data)
        } catch (error) {
            console.error("Error sending face landmarks:", error)
        }
    }

    const drawLandmarks = (drawingUtils, landmarks) => {
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_TESSELATION, {
            color: '#C0C0C070',
            lineWidth: 1,
        });
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE, { color: '#FF3030' });
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW, { color: '#FF3030' });
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, { color: '#30FF30' });
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW, { color: '#30FF30' });
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_FACE_OVAL, { color: '#E0E0E0' });
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LIPS, { color: '#E0E0E0' });
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS, { color: '#FF3030' });
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS, { color: '#30FF30' });
    }

    const initializeFaceLandmarker = async () => {
        const vision = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        const faceLandmarkerResponse = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task", delegate: "GPU" },
            runningMode: "VIDEO",
            numFaces: 1,
            outputFaceBlendshapes: true
        });

        faceLandmarkerRef.current = faceLandmarkerResponse;
    };

    const renderLoop = () => {
        if (videoRef.current.readyState >= 2 && videoRef.current.currentTime !== lastVideoTimeRef.current) {
            lastVideoTimeRef.current = videoRef.current.currentTime;

            if (canvasRef.current.width !== videoRef.current.videoWidth || canvasRef.current.height !== videoRef.current.videoHeight) {
                canvasRef.current.width = videoRef.current.videoWidth;
                canvasRef.current.height = videoRef.current.videoHeight;
            }

            const context = canvasRef.current.getContext('2d');

            if (!drawingUtilsRef.current) {
                drawingUtilsRef.current = new DrawingUtils(context);
            }

            context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

            const timestampMS = performance.now()

            const resultResponse = faceLandmarkerRef.current.detectForVideo(
                videoRef.current,
                timestampMS
            )

            sendFaceLandmarks(resultResponse, timestampMS)

            if (resultResponse.faceLandmarks.length > 0) {
                resultResponse.faceLandmarks.forEach((landmark) => {
                    drawLandmarks(
                        drawingUtilsRef.current,
                        landmark
                    );
                });

                setFaceResults(resultResponse)
            } else {
                setFaceResults(null);
            }
        }

        animationFrameRef.current = requestAnimationFrame(renderLoop);
    };

    const enableCamera = async () => {
        try {
            setIsCameraLoading(true);

            if (!faceLandmarkerRef.current) {
                await initializeFaceLandmarker();
            }

            const constraints = {
                audio: false,
                video: {
                    facingMode: 'user'
                }
            };

            const mediaStreamResponse = await navigator.mediaDevices.getUserMedia(constraints);

            setMediaStream(mediaStreamResponse);

            videoRef.current.srcObject = mediaStreamResponse;
            videoRef.current.onloadedmetadata = () => {
                videoRef.current.play();
            };

            setIsCameraEnabled(true);

            lastVideoTimeRef.current = -1;

            if (animationFrameRef.current === null) {
                renderLoop();
            }
        } catch (error) {
            if (mediaStream) {
                mediaStream.getTracks().forEach(track => {
                    track.stop();
                });

                setMediaStream(null);
            }

            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }

            setIsCameraEnabled(false);
        } finally {
            setIsCameraLoading(false);
        }
    };

    const disableCamera = async () => {
        if (animationFrameRef.current !== null) {
            cancelAnimationFrame(animationFrameRef.current);

            animationFrameRef.current = null;
        }

        if (mediaStream) {
            mediaStream.getTracks().forEach(track => {
                track.stop();
            });

            setMediaStream(null);
        }

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }

        if (canvasRef.current) {
            const context = canvasRef.current.getContext('2d');

            context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }

        setIsCameraEnabled(false);
        setIsCameraLoading(false);
        setFaceResults(null);

        lastVideoTimeRef.current = -1;
    };

    return (
        <div
            className="bg-[#FFFFFF] w-[80%] h-auto flex flex-col justify-center items-center rounded-md p-4 gap-4"
        >
            <p
                className="w-full font-bold text-lg text-start"
            >Camera</p>
            <div
                className='w-full flex flex-row gap-4'
            >
                <div
                    className='w-[60%] flex flex-col gap-4'
                >
                    <div className="relative w-full">
                        <video
                            className='w-full aspect-video rounded-md bg-black'
                            ref={videoRef}
                            autoPlay
                            muted
                            playsInline
                        />

                        <canvas
                            ref={canvasRef}
                            className='absolute top-0 left-0 w-full h-full pointer-events-none'
                        />
                    </div>

                    {!isCameraEnabled ? (
                        <button
                            className='w-full bg-[#FCA311] p-2 rounded-md text-white font-bold'
                            onClick={enableCamera}>
                            Enable Camera
                        </button>
                    ) : (
                        <button
                            className='w-full bg-[#FCA311] p-2 rounded-md text-white font-bold'
                            onClick={disableCamera}>
                            Disable Camera
                        </button>
                    )}
                </div>
                <div
                    className='w-[40%] flex flex-col justify-center items-center gap-4'
                >
                    <div
                        className='w-full h-[50%] flex flex-col gap-4'
                    >
                        <h4
                            className='text-[#6D6D6D]'
                        >Encoded Morse:</h4>
                        <TextareaAutosize
                            style={{ flex: 1, width: '100%', backgroundColor: '#E5E5E5', borderRadius: '8px' }}
                        />
                    </div>
                    <div
                        className='w-full h-[50%] flex flex-col gap-4'
                    >
                        <h4
                            className='text-[#6D6D6D]'
                        >Decoded English:</h4>
                        <TextareaAutosize
                            style={{ flex: 1, width: '100%', backgroundColor: '#E5E5E5', borderRadius: '8px' }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Camera;