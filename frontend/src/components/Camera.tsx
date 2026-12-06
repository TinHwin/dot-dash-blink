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

    const lastFaceLandmarkerResultRequestRef = useRef(0);
    const lastVideoTimeRef = useRef(-1);
    const animationFrameRef = useRef(null);

    // Contain camera live feed
    const [mediaStream, setMediaStream] = useState(null);
    const [isCameraEnabled, setIsCameraEnabled] = useState(false);
    const [isCameraLoading, setIsCameraLoading] = useState(false);

    const [faceResults, setFaceResults] = useState(null);

    const [morseBuffer, setMorseBuffer] = useState('');
    const [possibleCharacters, setPossibleCharacters] = useState('');
    const [morseCode, setMorseCode] = useState('');
    const [plainText, setPlainText] = useState('');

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

    const sendIsCameraEnabled = async () => {
        try {
            const response = await fetch(
                'http://localhost:8000/camera/is-camera-enabled',
                {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        isCameraEnabled: isCameraEnabled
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
            console.error("Error sending is camera enabled:", error)
        }
    }

    useEffect(() => {
        sendIsCameraEnabled()
    }, [isCameraEnabled])

    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const response = await fetch(
                    "http://localhost:8000/morse/morse-result"
                );

                const data = await response.json()

                setMorseBuffer(data.morseBuffer);
                setPossibleCharacters(data.possibleCharacters);
                setMorseCode(data.morseCode);
                setPlainText(data.plainText);
            } catch (error) {
                console.error(error);
            }
        }, 100);

        return () => clearInterval(interval);
    }, []);

    const drawLandmarks = (drawingUtils, landmarks) => {
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE, { color: '#FF3030' });
        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, { color: '#30FF30' });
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

            const currentTime = performance.now();

            if (currentTime - lastFaceLandmarkerResultRequestRef.current >= 100) {
                lastFaceLandmarkerResultRequestRef.current = currentTime

                sendFaceLandmarks(resultResponse, timestampMS)
            }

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
            className="bg-white flex flex-col h-auto gap-4 p-4 rounded-md w-[90%]"
        >
            <div
                className='flex flex-row justify-between'
            >
                <p
                    className="font-bold text-lg"
                >
                    Camera
                </p>
                <p
                    className=''
                >
                    <span
                        className={isCameraEnabled ? 'animate-none text-[#00FF00]' : 'animate-pulse text-[#FF0000]'}
                    >{"\u2022"}</span> {isCameraEnabled ? ("Active"
                    ) : ("Inactive")}
                </p>
            </div>
            <div
                className='w-full flex flex-row justify-between gap-4'
            >
                <p
                    className='w-[50%]'
                >
                    Morse Buffer: {morseBuffer}
                </p>
                <p
                    className='w-[50%]'
                >
                    Possible characters: {possibleCharacters}
                </p>
            </div>
            <div
                className='w-full flex flex-col md:flex-row gap-4'
            >
                <div
                    className='w-full md:w-[50%] flex flex-col gap-4'
                >
                    <div className="relative w-full">
                        <video
                            autoPlay
                            className='aspect-video bg-black rounded-md w-full'
                            muted
                            playsInline
                            ref={videoRef}
                        />
                        <canvas
                            className='absolute h-full left-0 pointer-events-none top-0 w-full'
                            ref={canvasRef}
                        />
                    </div>

                    {!isCameraEnabled ? (
                        <button
                            className='bg-[#FCA311] font-bold p-2 rounded-md text-white w-full'
                            onClick={enableCamera}>
                            Enable Camera
                        </button>
                    ) : (
                        <button
                            className='bg-[#FCA311] font-bold p-2 rounded-md text-white w-full'
                            onClick={disableCamera}>
                            Disable Camera
                        </button>
                    )}
                </div>
                <div
                    className='w-full md:w-[50%] flex flex-col gap-4'
                >
                    <div
                        className='w-full h-[50%] flex flex-col gap-4'
                    >
                        <p
                            className='text-[#6D6D6D]'
                        >
                            Morse Code:
                        </p>
                        <TextareaAutosize
                            className='aspect-32/9 md:aspect-auto'
                            readOnly
                            style={{ backgroundColor: '#E5E5E5', borderRadius: '8px', flex: 1, padding: '4px', width: '100%' }}
                            value={morseCode}
                        />
                    </div>
                    <div
                        className='w-full h-[50%] flex flex-col gap-4'
                    >
                        <p
                            className='text-[#6D6D6D]'
                        >
                            Plain Text:
                        </p>
                        <TextareaAutosize
                            className='aspect-32/9 md:aspect-auto'
                            readOnly
                            style={{ backgroundColor: '#E5E5E5', borderRadius: '8px', flex: 1, padding: '4px', width: '100%' }}
                            value={plainText}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Camera;