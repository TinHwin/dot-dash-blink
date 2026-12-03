import { useEffect, useState } from 'react';

import Slider from '@mui/material/Slider'

function MorseCodeTiming() {
    const [dotDuration, setDotDuration] = useState(500)

    useEffect(() => {
        const sendDotDuration = async () => {
            try {
                const response = await fetch(
                    "http://localhost:8000/morse/dot-duration",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(
                            dotDuration
                        )
                    }
                )

                console.log("HTTP Status:", response.status);
                
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(JSON.stringify(data));
                }

                console.log("FastAPI response:", data)
            } catch (error) {
                console.error("Error sending dot duration:", error)
            }
        }

        sendDotDuration()
    }, [dotDuration]);

    return (
        <div
            className="flex flex-col bg-[#FFFFFF] w-[80%] rounded-md p-4 gap-4"
        >
            <p
                className="font-bold text-lg"
            >Morse Code Timing</p>
            <div
                className='flex flex-row justify-between items-center gap-4'
            >
                <h4
                    className='text-[#6D6D6D]'
                >Dot Duration:</h4>
                <Slider
                aria-label=''
                onChange={(event, value) => {
                    setDotDuration(value)
                }}
                defaultValue={500}
                valueLabelDisplay='auto'
                shiftStep={100}
                step={100}
                marks
                min={100}
                max={1000}
                sx={{
                    flex: 7,
                    color: "#14213D"
                }}
                />
                <p
                    className='rounded-md text-[#14213D] p-2'
                >{dotDuration}ms</p>
            </div>
            <div
                className="grid grid-cols-3 gap-4"
            >
                <div
                    className="bg-[#FCA311] flex justify-evenly items-center gap-4 p-2 rounded-md"
                >
                    <h4
                        className='flex-3 font-bold text-start text-white'
                    >Dash (3x):</h4>
                    <h4
                        className='flex-1 text-end text-white'
                    >{dotDuration * 3}ms</h4>
                </div>
                <div
                    className="bg-[#FCA311] flex justify-evenly items-center gap-4 p-2 rounded-md"
                >
                    <h4
                        className='flex-3 font-bold text-start text-white'
                    >Letter Gap (3x):</h4>
                    <h4 
                    className='flex-1 text-end text-white'
                    >{dotDuration * 3}ms</h4>
                </div>
                <div
                    className="bg-[#FCA311] flex justify-evenly items-center gap-4 p-2 rounded-md"
                >
                    <h4
                        className='flex-3 font-bold text-start text-white'
                    >Word Gap (7x):</h4>
                    <h4
                        className='flex-1 text-end text-white'
                    >{dotDuration * 7}ms</h4>
                </div>
            </div>
        </div>
    )
}

export default MorseCodeTiming