import {
    useEffect,
    useState
} from 'react';

import {
    Slider
} from '@mui/material';

const VITE_API_URL = import.meta.env.VITE_API_URL;

function MorseCodeTiming() {
    const [timeUnitMS, setTimeUnitMS] = useState(500)

    useEffect(() => {
        const sendTimeUnit = async () => {
            try {
                const response = await fetch(
                    `${VITE_API_URL}/morse/time-unit-ms`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(
                            timeUnitMS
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
                console.error("Error Sending Time Unit ms", error)
            }
        }

        sendTimeUnit()

    }, [timeUnitMS]);

    return (
        <div
            className='bg-white flex flex-col gap-4 p-4 w-[90%]'
        >
            <h2
                className='font-bold text-lg'
            >
                Morse Code Timing
            </h2>
            <div
                className='flex flex-row gap-4 items-center justify-between'
            >
                <h3
                    className='text-[#6D6D6D] whitespace-nowrap'
                >
                    Time Unit:
                </h3>
                <Slider
                    defaultValue={500}
                    min={100}
                    marks
                    max={1000}
                    onChange={(event, value) => {
                        setTimeUnitMS(value)
                    }}
                    shiftStep={100}
                    step={100}
                    sx={{
                        color: '#FCA311'
                    }}
                    valueLabelDisplay='auto'
                    valueLabelFormat={(value) => `${value}ms`}
                />
                <p
                    className='font-bold'
                >
                    {timeUnitMS}ms
                </p>
            </div>
            <div
                className='flex flex-row justify-between'
            >
                <ul
                    className='flex flex-col gap-4 list-disc list-inside'
                >
                    <li
                        className='list-disc font-bold'
                    >
                        Dot <span
                            className='font-normal text-[#6D6D6D]'
                        >
                            (1 Time Unit):
                        </span>
                    </li>
                    <li
                        className='list-disc font-bold'
                    >
                        Dash <span
                            className='font-normal text-[#6D6D6D]'
                        >
                            (3 Time Units):
                        </span>
                    </li>
                    <li
                        className='list-disc font-bold'
                    >
                        Gap Between Elements <span
                            className='font-normal text-[#6D6D6D]'
                        >
                            (1 Time Unit):
                        </span>
                    </li>
                    <li
                        className='list-disc font-bold'
                    >
                        Gap Between Characters <span
                            className='font-normal text-[#6D6D6D]'
                        >
                            (3 Time Units):
                        </span>
                    </li>
                    <li
                        className='list-disc font-bold'
                    >
                        Gap Between Words <span
                            className='font-normal text-[#6D6D6D]'
                        >
                            (7 Time Units):
                        </span>
                    </li>
                </ul>
                <ul
                    className='flex flex-col gap-4 text-end'
                >
                    <li
                        className='font-bold'
                    >
                        {timeUnitMS}ms
                    </li>
                    <li
                        className='font-bold'
                    >
                        {timeUnitMS * 3}ms
                    </li>
                    <li
                        className='font-bold'
                    >
                        {timeUnitMS}ms
                    </li>
                    <li
                        className='font-bold'
                    >
                        {timeUnitMS * 3}ms
                    </li>
                    <li
                        className='font-bold'
                    >
                        {timeUnitMS * 7}ms
                    </li>
                </ul>
            </div>
        </div>
    );
}

export default MorseCodeTiming;