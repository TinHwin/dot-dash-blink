import { useEffect, useState, useRef } from 'react'

function Camera() {
    const videoRef = useRef(null)

    const [stream, setStream] = useState(null)
    const [isCameraEnabled, setIsCameraEnabled] = useState(false)

    const enableCamera = async () => {
        try {
            const constraints = {
                audio: false,
                video: {
                    facingMode: "user",
                    width: 1280,
                    height: 720
                } 
            }

            const userMedia = await navigator.mediaDevices.getUserMedia(constraints)

            videoRef.current.srcObject = userMedia

            await videoRef.current.play()

            setStream(userMedia)
            setIsCameraEnabled(true)
        } catch (err) {

        }
    }

    const disableCamera = async () => {
        if (stream) {
            stream.getTracks().forEach(track => {
                track.stop()
            })

            setStream(null)
            setIsCameraEnabled(false)
        }
    }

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
                {!isCameraEnabled ? (
                <div
                    className='w-[60%]'
                >
                    <div
                        className='w-full flex flex-col gap-4'
                    >
                        <div
                        className='w-full aspect-video bg-black rounded-md'
                    >

                    </div>
                    <button 
                        className='w-full bg-[#FCA311] p-2 rounded-md text-white font-bold'
                        onClick={enableCamera}>
                        Enable Camera
                    </button>
                    </div>

                    <div>
                        
                    </div>
                </div>
            ) : (
                <div>
                                    <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className='w-full aspect-video rounded-md'
                />
                <button
                    className='bg-[#FCA311] p-2 rounded-md text-white font-bold'
                    onClick={disableCamera}>
                    Stop Camera
                </button>
                </div>
            )}
                <div
                    className='w-[40%] flex flex-col justify-center items-center gap-4'
                >
                    <div
                        className='w-full h-[50%] p-2 flex flex-col gap-4'
                    >
                        <h4
                            className='text-[#6D6D6D]'
                        >Encoded Morse:</h4>
                    </div>
                    <div
                        className='w-full p-2 h-[50%] flex flex-col gap-4'
                    >
                        <h4
                            className='text-[#6D6D6D]'
                        >Decoded English:</h4>
                        <div
                            className='w-full h-full bg-[#6D6D6D]'
                        >
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Camera