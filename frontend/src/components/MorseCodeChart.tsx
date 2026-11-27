import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

function createData(
    letter1: string,
    morse1: string,
    letter2: string,
    morse2: string
) {
    return { letter1, morse1, letter2, morse2 }
}

const rows1 = [
    createData("A", ".-", "N", "-."),
    createData("B", "-...", "O", "---"),
    createData("C", "-.-.", "P", ".--."),
    createData("D", "-..", "Q", "--.-"),
    createData("E", ".", "R", ".-."),
    createData("F", "..-.", "S", "..."),
    createData("G", "--.", "T", "-"),
    createData("H", "....", "U", "..-"),
    createData("I", "..", "V", "...-"),
    createData("J", ".---", "W", ".--"),
    createData("K", "-.-", "X", "-..-"),
    createData("L", ".-..", "Y", "-.--"),
    createData("M", "--", "Z", "--.."),
    createData("1", ".----", "6", "-...."),
    createData("2", "..---", "7", "--..."),
    createData("3", "...--", "8", "---.."),
    createData("4", "....-", "9", "----."),
    createData("5", ".....", "0", "-----")
];

const rows2 = [
    createData("1", ".----", "6", "-...."),
    createData("2", "..---", "7", "--..."),
    createData("3", "...--", "8", "---.."),
    createData("4", "....-", "9", "----."),
    createData("5", ".....", "0", "-----")
]

function MorseCodeChart() {
    return (
        <div
            className='bg-white flex flex-col w-[80%] rounded-md gap-4 p-4'
        >
        <p
            className="font-bold text-lg text-start"
        >Morse Code Chart</p>
        <TableContainer
            component={Paper} 
            sx={{width: "100%"}}
        >
            <Table>
                <TableHead
                    sx={{
                        bgcolor: '#14213D',
                    }}
                >
                    <TableRow
                        sx={{
                        }}
                    >
                        <TableCell
                            sx={{
                                textAlign: 'center',
                                color: 'white',
                                fontWeight: 'bold',
                            }}
                        >Letter</TableCell>
                        <TableCell
                            sx={{
                                textAlign: 'center',
                                color: 'white',
                                fontWeight: 'bold'
                            }}
                        >Morse</TableCell>
                        <TableCell
                            sx={{
                                textAlign: 'center',
                                color: 'white',
                                fontWeight: 'bold'
                            }}
                        >Letter</TableCell>
                        <TableCell
                            sx={{
                                textAlign: 'center',
                                color: 'white',
                                fontWeight: 'bold'
                            }}
                        >Morse</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows1.map((row) => (
                        <TableRow
                        >
                            <TableCell component="th" scope="row"
                                sx={{
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >
                                {row.letter1}
                            </TableCell>    
                            <TableCell
                                sx={{
                                    textAlign: 'center',
                                    color: '#6D6D6D'
                                }}
                            >{row.morse1}</TableCell>
                            <TableCell
                                sx={{
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >{row.letter2}</TableCell>
                            <TableCell
                                sx={{
                                    textAlign: 'center'
                                }}
                            >{row.morse2}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
        <TableContainer
            component={Paper} 
            sx={{width: "100%"}}
        >
            <Table>
                <TableHead
                    sx={{
                        bgcolor: '#14213D',
                    }}
                >
                    <TableRow
                        sx={{
                        }}
                    >
                        <TableCell
                            sx={{
                                textAlign: 'center',
                                color: 'white',
                                fontWeight: 'bold',
                            }}
                        >Number</TableCell>
                        <TableCell
                            sx={{
                                textAlign: 'center',
                                color: 'white',
                                fontWeight: 'bold'
                            }}
                        >Morse</TableCell>
                        <TableCell
                            sx={{
                                textAlign: 'center',
                                color: 'white',
                                fontWeight: 'bold'
                            }}
                        >Number</TableCell>
                        <TableCell
                            sx={{
                                textAlign: 'center',
                                color: 'white',
                                fontWeight: 'bold'
                            }}
                        >Morse</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows2.map((row) => (
                        <TableRow
                        >
                            <TableCell component="th" scope="row"
                                sx={{
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >
                                {row.letter1}
                            </TableCell>    
                            <TableCell
                                sx={{
                                    textAlign: 'center'
                                }}
                            >{row.morse1}</TableCell>
                            <TableCell
                                sx={{
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >{row.letter2}</TableCell>
                            <TableCell
                                sx={{
                                    textAlign: 'center'
                                }}
                            >{row.morse2}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
        </div>
    )
}

export default MorseCodeChart