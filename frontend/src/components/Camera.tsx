import {
    useEffect,
    useRef,
    useState
} from 'react';

import {
    CameraOffIcon,
    CameraIcon,
    EraserIcon,
    LensIcon,
    PauseIcon,
    PlayIcon,
    Volume2Icon,
    VolumeOffIcon,
} from 'lucide-react';

import {
    DrawingUtils,
    FaceLandmarker,
    FilesetResolver
} from '@mediapipe/tasks-vision';

import {
    Button,
    TextField
} from '@mui/material';

const VITE_API_URL = import.meta.env.VITE_API_URL;

function Camera() {
    const [clientId, setClientId] = useState(Math.floor(new Date().getTime() / 1000));

    // Display video
    const videoRef = useRef(null);
    // Display face landmarks
    const canvasRef = useRef(null);

    // Initialize face landmarker
    const faceLandmarkerRef = useRef(null);

    // Initialize face landmarker drawer
    const drawingUtilsRef = useRef(null);

    // Check last face landmarker request send time
    const lastFaceLandmarkerResultRef = useRef(0);
    // Time of last video frame
    const lastVideoTimeRef = useRef(-1);
    // Current frame
    const animationFrameRef = useRef(null);

    const audioContextRef = useRef<AudioContext | null>(null);

    // Contain camera live feed
    const [mediaStream, setMediaStream] = useState(null);
    const [isCameraEnabled, setIsCameraEnabled] = useState(false);
    const [isSoundEnabled, setIsSoundEnabled] = useState(false);
    const [isCameraLoading, setIsCameraLoading] = useState(false);

    const [faceLandmarkerResult, setFaceLandmarkerResult] = useState(null);

    // const [timestampMS, setTimestampMS] = useState(0);

    const [currentMorse, setCurrentMorse] = useState('');
    const [morseBuffer, setMorseBuffer] = useState('');
    const [possibleCharacters, setPossibleCharacters] = useState([]);
    const [morseCode, setMorseCode] = useState('');
    const [plainText, setPlainText] = useState('');

    const eyeStateRef = useRef("eye_opened");
    const eyeStateTimestampRef = useRef(0);
    const eyeStateCurrentTimestampRef = useRef(0);

    const websocketRef = useRef(null);

    const sendIsCameraEnabled = async () => {
        try {
            const response = await fetch(
                `${VITE_API_URL}/camera/is-camera-enabled`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        is_camera_enabled: isCameraEnabled
                    })
                }
            )

            console.log("HTTP Status:", response.status);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(JSON.stringify(data));
            }

            console.log("FastAPI Response:", data);
        } catch (error) {
            console.error("Error Sending Is Camera Enabled:", error);
        }
    }

    interface Point {
        x: number;
        y: number
    }

    // Face Landmarks Reference: https://storage.googleapis.com/mediapipe-assets/documentation/mediapipe_face_landmark_fullsize.png
    const LEFT_EYE_LANDMARKS = [362, 385, 387, 263, 373, 380];
    const RIGHT_EYE_LANDMARKS = [33, 160, 158, 133, 153, 144];

    const calculateEuclideanDistance = (p1: Point, p2: Point) => {
        return Math.hypot(p2.x - p1.x, p2.y - p1.y);
    };

    const calculateEyeAspectRatio = (eyeLandmarks: Point[]) => {
        const [p1, p2, p3, p4, p5, p6] = eyeLandmarks;

        // Vertical Distances
        const verticalDistance1 = calculateEuclideanDistance(p2, p6);
        const verticalDistance2 = calculateEuclideanDistance(p3, p5);

        // Horizontal Distance
        const horizontalDistance = 2 * calculateEuclideanDistance(p1, p4);

        return (
            (verticalDistance1 + verticalDistance2) / horizontalDistance
        );
    };

    // EAR below threshold is considers blinking.
    const EAR_THRESHOLD = 0.20

    const isEyeBlinking = (faceLandmarks) => {
        const leftEyeEAR = calculateEyeAspectRatio(
            LEFT_EYE_LANDMARKS.map(index => faceLandmarks[index])
        );
        const rightEyeEAR = calculateEyeAspectRatio(
            RIGHT_EYE_LANDMARKS.map(index => faceLandmarks[index])
        );

        const averageEAR = (leftEyeEAR + rightEyeEAR) / 2;

        return averageEAR < EAR_THRESHOLD;
    };

    const detectEyeTransition = (faceLandmarks, timestampMS: number) => {
        const isBlinking = isEyeBlinking(faceLandmarks);

        // Eye transition from opened to closed
        if (isBlinking == true && eyeStateRef.current === "eye_opened") {
            eyeStateRef.current = "eye_closed";

            const eyeOpenedDurationMS = timestampMS - eyeStateTimestampRef.current;

            eyeStateTimestampRef.current = timestampMS;

            console.log(eyeOpenedDurationMS)
            sendEyeState("eye_opened", eyeOpenedDurationMS);
        }
        // Eye transition from closed to opened
        else if (isBlinking == false && eyeStateRef.current === "eye_closed") {
            eyeStateRef.current = "eye_opened";

            const eyeClosedDurationMS = timestampMS - eyeStateTimestampRef.current

            eyeStateTimestampRef.current = timestampMS;

            console.log(eyeClosedDurationMS)
            sendEyeState("eye_closed", eyeClosedDurationMS);
        }
    };

    useEffect(() => {
        const wsUrl = VITE_API_URL.replace(/^http/, "ws");

        let ws;
        let reconnectTimer;
        let isUnmounted = false;

        const connectWebSocket = () => {
            if (isUnmounted) return;

            ws = new WebSocket(`${wsUrl}/face/eye-state`);

            websocketRef.current = ws;

            ws.onopen = (event) => {
                console.log("WebSocket connected")
            }

            ws.onmessage = (event) => {
                const data = JSON.parse(event.data)

                console.log(data)

                setCurrentMorse(data.currentMorse);
                setMorseBuffer(data.morseBuffer);
                setPossibleCharacters(data.possibleCharacters);
                setMorseCode(data.morseCode);
                setPlainText(data.plainText);
            };

            ws.onclose = (event) => {
                console.log("WebSocket disconnected. Retrying...");

                if (isUnmounted) return;

                reconnectTimer = setTimeout(() => {
                    connectWebSocket();
                }, 3000)
            }
        };

        connectWebSocket();

        return () => {
            isUnmounted = true;

            clearTimeout(reconnectTimer);

            if (websocketRef.current) {
                websocketRef.current.close();
                websocketRef.current = null;
            }
        };
    }, []);

    const sendEyeState = (eyeState, eyeStateDurationMS) => {
        if (!websocketRef.current || websocketRef.current.readyState !== WebSocket.OPEN) {
            console.warn("WebSocket is not connected");

            return
        }

        console.log(eyeState, eyeStateDurationMS)
        websocketRef.current.send(JSON.stringify({
            eye_state: eyeState,
            eye_state_duration_ms: eyeStateDurationMS
        }));
    };

    const initializeFaceLandmarkerRef = async () => {
        const vision = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm"
        );

        const faceLandmarkerResponse = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task", delegate: "GPU" },
            runningMode: "VIDEO",
            numFaces: 1,
            outputFaceBlendshapes: true
        });

        faceLandmarkerRef.current = faceLandmarkerResponse;
    };

    const initializeAudioContext = () => {
        if (!audioContextRef.current || audioContextRef.current.state === 'closed') {

            audioContextRef.current = new AudioContext()
        }
    }

    const toggleAudio = () => {
        initializeAudioContext()

        if (audioContextRef.current?.state === 'running') {
            audioContextRef.current.suspend().then(() => {
                setIsSoundEnabled(false)
            })
        } if (audioContextRef.current?.state === 'suspended') {
            audioContextRef.current.resume().then(() => {
                setIsSoundEnabled(true)
            })
        }
    }

    const playMorseSound = async () => {
        const audioContext = audioContextRef.current

        if (!audioContext || audioContext.state === 'closed') {
            return;
        }

        if (audioContext.state === 'suspended') {
            await audioContext.resume()
        }

        // 100 ms
        const timeUnit = 0.1

        const dotDuration = timeUnit
        const dashDuration = timeUnit * 3
        const gapDuration = timeUnit

        let startTime = audioContext.currentTime + 0.05

        for (const character of morseCode) {
            if (character !== '.' && character !== '-') continue

            const soundDuration = character === '.' ? dotDuration : dashDuration

            const oscillator = audioContext.createOscillator()
            oscillator.type = 'sine'
            oscillator.frequency.value = 500

            const gain = audioContext.createGain()
            gain.gain.value = 0.5

            oscillator.connect(gain)
            gain.connect(audioContext.destination)

            oscillator.start(startTime)
            oscillator.stop(startTime + soundDuration)

            oscillator.onended = () => {
                oscillator.disconnect()
                gain.disconnect()
            }

            startTime += (soundDuration + gapDuration)
        }
    }

    const sendPauseWorker = async () => {
        try {
            const response = await fetch(
                `${VITE_API_URL}/worker/pause-worker`,
                {
                    method: "POST"
                }
            )

            console.log("HTTP Status:", response.status);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(JSON.stringify(data));
            }

            console.log("FastAPI Response:", data);
        } catch (error) {
            console.error("Error Sending Pause Worker:", error);
        }
    }

    const sendResumeWorker = async () => {
        try {
            const response = await fetch(
                `${VITE_API_URL}/worker/resume-worker`,
                {
                    method: "POST"
                }
            )

            console.log("HTTP Status:", response.status);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(JSON.stringify(data));
            }

            console.log("FastAPI Response:", data);
        } catch (error) {
            console.error("Error Sending Resume Worker:", error);
        }
    }

    const sendStopWorker = async () => {
        try {
            const response = await fetch(
                `${VITE_API_URL}/worker/stop-worker`,
                {
                    method: "POST"
                }
            )

            console.log("HTTP Status:", response.status);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(JSON.stringify(data));
            }

            console.log("FastAPI Response:", data);
        } catch (error) {
            console.error("Error Sending Stop Worker:", error);
        }
    }

    const enableCamera = async () => {
        try {
            setIsCameraLoading(true);

            sendResumeWorker()

            if (!faceLandmarkerRef.current) {
                await initializeFaceLandmarkerRef();
            }

            const constraints = {
                audio: false,
                video: {
                    facingMode: 'user'
                }
            };

            const mediaStreamResponse = await navigator.mediaDevices.getUserMedia(constraints);

            // FIX
            if (audioContextRef.current?.state === 'suspended') {
                await audioContextRef.current.resume();
            }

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
    }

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
        setFaceLandmarkerResult(null);

        sendStopWorker()

        lastVideoTimeRef.current = -1;
    }

    const pauseCamera = async () => {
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
        setFaceLandmarkerResult(null);

        sendPauseWorker()

        lastVideoTimeRef.current = -1;
    }

    const resetMorseBuffer = async () => {
        try {
            const response = await fetch(
                `${VITE_API_URL}/morse/reset-morse-buffer`,
                {
                    method: "POST"
                }
            )

            console.log("HTTP Status:", response.status);

            const data = await response.json()

            if (!response.ok) {
                throw new Error(JSON.stringify(data));
            }

            console.log("FastAPI response:", data);

            setMorseBuffer(data.morseBuffer);
        } catch (error) {
            console.error("Error Sending Reset Morse Buffer:", error)
        }
    }

    const resetMorseCodeAndPlainText = async () => {
        try {
            const response = await fetch(
                `${VITE_API_URL}/morse/reset-morse-code-and-plain-text`,
                {
                    method: 'POST'
                }
            )

            console.log('HTTP Status:', response.status);

            const data = await response.json()

            if (!response.ok) {
                throw new Error(JSON.stringify(data));
            }

            console.log('FastAPI response:', data);

            setMorseCode(data.morseCode);
            setPlainText(data.plainText);
        } catch (error) {
            console.error('Error Sending Reset Morse Code And Plain Text:', error)
        }
    }

    const drawFaceLandmarks = (drawingUtils, faceLandmarks) => {
        drawingUtils.drawConnectors(faceLandmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE, { color: 'white' });
        drawingUtils.drawConnectors(faceLandmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, { color: 'white' });
        drawingUtils.drawConnectors(faceLandmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS, { color: 'white' });
        drawingUtils.drawConnectors(faceLandmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS, { color: 'white' });
    }

    useEffect(() => {
        sendIsCameraEnabled()
    }, [isCameraEnabled])

    useEffect(() => {
        initializeAudioContext()
    }, [])

    const renderLoop = () => {
        if (!videoRef.current) return;

        if (videoRef.current.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && videoRef.current.currentTime !== lastVideoTimeRef.current) {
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

            const timestampMS = performance.now();

            const faceLandmarkerResult = faceLandmarkerRef.current.detectForVideo(
                videoRef.current,
                timestampMS
            );

            if (faceLandmarkerResult.faceLandmarks.length > 0) {
                eyeStateCurrentTimestampRef.current = timestampMS - eyeStateTimestampRef.current

                detectEyeTransition(faceLandmarkerResult.faceLandmarks[0], timestampMS)

                drawFaceLandmarks(drawingUtilsRef.current, faceLandmarkerResult.faceLandmarks[0])

                setFaceLandmarkerResult(faceLandmarkerResult)
            } else {
                setFaceLandmarkerResult(null);
            }
        }

        animationFrameRef.current = requestAnimationFrame(renderLoop);
    }

    const formatVideoTimestamp = () => {
        if (lastVideoTimeRef.current === -1) {
            return [0, 0, 0]
                .map(value => String(value).padStart(2, '0'))
                .join(':');
        }

        const hours = Math.floor(lastVideoTimeRef.current / 3600);
        const minutes = Math.floor((lastVideoTimeRef.current % 3600) / 60);
        const seconds = Math.floor(lastVideoTimeRef.current % 60);

        return [hours, minutes, seconds]
            .map(value => String(value).padStart(2, '0'))
            .join(':');
    }

    return (
        <div
            className='bg-white flex flex-col gap-4 p-4 w-[90%]'
        >
            <h2
                className='font-bold text-lg'
            >
                Camera
            </h2>
            <div
                className='flex flex-col md:flex-row gap-4 w-full'
            >
                <div
                    className='flex flex-col gap-4 w-full md:w-[50%]'
                >
                    <div
                        className='relative w-full'
                    >
                        <div
                            className='relative w-full'
                        >
                            <div className='absolute border-l-2 border-t-2 border-white h-8 left-2 top-2 w-8'></div>
                            <div className='absolute border-r-2 border-t-2 border-white h-8 right-2 top-2 w-8'></div>
                            <div className='absolute border-b-2 border-r-2 border-white bottom-2 h-8 right-2 w-8'></div>
                            <div className='absolute border-b-2 border-l-2 border-white bottom-2 h-8 left-2 w-8'></div>
                            <video
                                autoPlay
                                className={`aspect-video ${isCameraEnabled ? 'bg-white' : 'bg-black'} object-none w-full`}
                                muted
                                playsInline
                                ref={videoRef}
                            />
                        </div>
                        <canvas
                            className='absolute h-full left-0 pointer-events-none top-0 w-full'
                            ref={canvasRef}
                        />
                        <div
                            className='absolute flex flex-row h-fit justify-between left-6 origin-top right-6 top-6'
                        >
                            <div
                                className='flex flex-row gap-2 h-fit items-center w-fit'
                            >
                                <LensIcon
                                    className={isCameraEnabled ? 'animate-none' : 'animate-none'}
                                    fill={isCameraEnabled ? '#00FF00' : '#FF0000'}
                                    size={12}
                                    strokeWidth={0}
                                />
                                <p
                                    className='leading-none m-0 p-0 font-semibold text-white'
                                >
                                    {isCameraEnabled ? ('Active') : ('Inactive')}
                                </p>
                            </div>
                            <div
                                className='h-fit w-fit'
                            >
                                <p
                                    className='leading-none m-0 p-0 font-semibold text-white'
                                >
                                    {formatVideoTimestamp(lastVideoTimeRef.current)}
                                </p>
                            </div>
                        </div>
                        {isCameraEnabled ? (
                            <div
                                className='absolute bottom-6 flex flex-col items-center justify-between origin-center top-6 w-full'
                            >
                                <p
                                    className='leading-none m-0 p-0 font-semibold text-white'
                                >
                                    {eyeStateRef.current === "eye_opened" ? "Eyes Open" : "Eyes Close"}
                                </p>
                                <p
                                    className='leading-none m-0 p-0 font-semibold text-white'
                                >
                                    {Math.round(eyeStateCurrentTimestampRef.current)}ms
                                </p>
                            </div>
                        ) : (<div></div>)}

                        <div
                            className='absolute bottom-6 flex flex-row gap-4 h-fit origin-bottom-right right-6 w-fit'
                        >
                            {isCameraEnabled ? (
                                <CameraIcon
                                    color='white'
                                />
                            ) : (
                                <CameraOffIcon
                                    color='white'
                                />
                            )}
                            {isSoundEnabled ? (
                                <Volume2Icon
                                    color='white'
                                />
                            ) : (
                                <VolumeOffIcon
                                    color='white'
                                />
                            )}
                        </div>
                    </div>
                    <div
                        className='flex gap-4 justify-between w-full'
                    >
                        {!isCameraEnabled ? (
                            <Button
                                className={'w-full'}
                                startIcon={<CameraIcon />}
                                sx={{
                                    backgroundColor: '#FCA311',
                                    color: 'white',
                                }}
                                onClick={enableCamera}
                                variant='contained'
                            >
                                Enable Camera
                            </Button>
                        ) : (
                            <Button
                                className={'w-[50%]'}
                                startIcon={<CameraOffIcon />}
                                sx={{
                                    backgroundColor: '#FCA311',
                                    color: 'white',
                                }}
                                onClick={disableCamera}
                                variant='contained'
                            >
                                Disable Camera
                            </Button>
                        )}
                        {!isCameraEnabled ? (
                            <></>
                        ) : (
                            <Button
                                className={isCameraEnabled ? 'w-[50%]' : 'w-full'}
                                startIcon={<PauseIcon />}
                                sx={{
                                    backgroundColor: '#FCA311',
                                    color: 'white',
                                }}
                                onClick={pauseCamera}
                                variant='contained'
                            >
                                Pause Camera
                            </Button>
                        )}
                    </div>
                </div>
                <div
                    className='flex flex-col gap-4 w-full md:w-[50%]'
                >
                    <div
                        className='flex flex-row gap-4 items-center justify-between w-full'
                    >
                        <TextField
                            defaultValue={' '}
                            label='Morse Buffer'
                            slotProps={{
                                input: {
                                    readOnly: true
                                }
                            }}
                            sx={{
                                flex: 8
                            }}
                            value={morseBuffer}
                            variant='standard'
                        />
                        <Button
                            startIcon={<EraserIcon />}
                            sx={{
                                backgroundColor: '#FCA311',
                                color: 'white',
                                flex: 3
                            }}
                            onClick={resetMorseBuffer}
                            variant='contained'
                        >
                            Clear Buffer
                        </Button>
                    </div>
                    <div
                        className='flex flex-col gap-4 h-full w-full'
                    >
                        <h3
                            className='text-[#6D6D6D]'
                        >
                            Possible Characters:
                        </h3>
                        <div
                            className='h-full'
                        >
                            {morseBuffer.length === 0 ? (
                                <p></p>
                            ) : (
                                <div
                                    className='auto-rows-fr gap-4 grid grid-cols-5 md:grid-rows-4 h-full'
                                >
                                    {(possibleCharacters ?? []).map((morse, index) => (
                                        <div
                                            className='bg-[#14213D] p-2 rounded-md'
                                            key={index}
                                        >
                                            <p
                                                className='font-bold text-white text-center'
                                            >
                                                {morse.character}
                                            </p>
                                            <p
                                                className='font-bold text-white text-center'
                                            >
                                                {morse.morseCode}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <div
                className='flex flex-col md:flex-row gap-4 justify-between w-full'
            >
                <div
                    className='flex flex-col gap-4 w-full md:w-[50%]'
                >
                    <TextField
                        defaultValue=" "
                        label="Input - Morse Code"
                        multiline
                        rows={5}
                        slotProps={{
                            input: {
                                readOnly: true
                            }
                        }}
                        sx={{
                            height: '100%',
                            '& .MuiInputBase-root': {
                                height: '100%'
                            }
                        }}
                        value={morseCode}
                    />
                    <div
                        className='flex flex-row gap-4 justify-between w-full'
                    >
                        {!isSoundEnabled ? (
                            <Button
                                onClick={toggleAudio}
                                startIcon={<Volume2Icon />}
                                sx={{
                                    backgroundColor: '#FCA311',
                                    color: 'white',
                                    width: '100%'
                                }}
                                variant='contained'
                            >
                                Enable Sound
                            </Button>
                        ) : (
                            <div
                                className='flex flex-row gap-4 justify-between w-full'
                            >
                                <Button
                                    onClick={toggleAudio}
                                    startIcon={<VolumeOffIcon />}
                                    sx={{
                                        backgroundColor: '#FCA311',
                                        color: 'white',
                                        width: '50%'
                                    }}
                                    variant='contained'
                                >
                                    Disable Sound
                                </Button>
                                <Button
                                    onClick={playMorseSound}
                                    startIcon={<PlayIcon />}
                                    sx={{
                                        backgroundColor: '#FCA311',
                                        color: 'white',
                                        width: '50%'
                                    }}
                                    variant='contained'
                                >
                                    Play Sound
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
                <div
                    className='flex flex-col gap-4 w-full md:w-[50%]'
                >
                    <TextField
                        defaultValue=" "
                        label="Output - Plain Text"
                        multiline
                        rows={5}
                        slotProps={{
                            input: {
                                readOnly: true
                            }
                        }}
                        sx={{
                            height: '100%',
                            '& .MuiInputBase-root': {
                                height: '100%'
                            }
                        }}
                        value={plainText}
                    />
                    <Button
                        onClick={resetMorseCodeAndPlainText}
                        startIcon={<EraserIcon />}
                        sx={{
                            backgroundColor: '#FCA311',
                            color: 'white',
                            width: '100%',
                            height: '100%'
                        }}
                        variant='contained'
                    >
                        Clear Morse Code & Plain Text
                    </Button>
                </div>
            </div>
        </div >
    );
}

export default Camera;