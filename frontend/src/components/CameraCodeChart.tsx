import {
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow
} from '@mui/material';

function createData(
    character1: string,
    morseCode1: string,
    character2: string,
    morseCode2: string
) {
    return { character1, morseCode1, character2, morseCode2 };
}

const rows1 = [
    createData('A', '.-', 'N', '-.'),
    createData('B', '-...', 'O', '---'),
    createData('C', '-.-', 'P', '---'),
    createData('D', '-..', 'Q', '--.-'),
    createData('E', '.', 'R', '.-.'),
    createData('F', '..-.', 'S', '...'),
    createData('G', '--.', 'T', '-'),
    createData('H', '....', 'U', '..-'),
    createData('I', '..', 'V', '...-'),
    createData('J', '.---', 'W', '.--'),
    createData('K', '-.-', 'X', '-..-'),
    createData('L', '.-..', 'Y', '-.--'),
    createData('M', '--', 'Z', '--..')
];

const rows2 = [
    createData('0', '-----', '5', '.....'),
    createData('1', '.----', '6', '-....'),
    createData('2', '..---', '7', '--...'),
    createData('3', '...--', '8', '---..'),
    createData('4', '....-', '9', '----.'),
];

function MorseCodeChart() {
    return (
        <div
            className='bg-white flex flex-col gap-4 p-4 w-[90%]'
        >
            <h2
                className='font-bold text-lg'
            >
                Morse Code Chart
            </h2>
            <h3
                className='text-[#6D6D6D]'
            >
                Letters (A-Z)
            </h3>
            <TableContainer
                component={Paper}
                sx={{
                    width: '100%'
                }}
            >
                <Table>
                    <TableHead
                        sx={{
                            bgcolor: '#14213D'
                        }}
                    >
                        <TableRow>
                            <TableCell
                                sx={{
                                    color: 'white',
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >
                                Letter
                            </TableCell>
                            <TableCell
                                sx={{
                                    color: 'white',
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >
                                Morse Code
                            </TableCell>
                            <TableCell
                                sx={{
                                    color: 'white',
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >
                                Letter
                            </TableCell>
                            <TableCell
                                sx={{
                                    color: 'white',
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >
                                Morse Code
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows1.map((row) => (
                            <TableRow>
                                <TableCell
                                    component='th'
                                    scope='row'
                                    sx={{
                                        fontWeight: 'bold',
                                        textAlign: 'center'
                                    }}
                                >
                                    {row.character1}
                                </TableCell>
                                <TableCell
                                    component='th'
                                    scope='row'
                                    sx={{
                                        fontWeight: 'bold',
                                        textAlign: 'center'
                                    }}
                                >
                                    {row.morseCode1}
                                </TableCell>
                                <TableCell
                                    component='th'
                                    scope='row'
                                    sx={{
                                        fontWeight: 'bold',
                                        textAlign: 'center'
                                    }}
                                >
                                    {row.character2}
                                </TableCell>
                                <TableCell
                                    component='th'
                                    scope='row'
                                    sx={{
                                        fontWeight: 'bold',
                                        textAlign: 'center'
                                    }}
                                >
                                    {row.morseCode2}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <h3
                className='text-[#6D6D6D]'
            >
                Numbers (0-9)
            </h3>
            <TableContainer
                component={Paper}
                sx={{
                    width: '100%'
                }}
            >
                <Table>
                    <TableHead
                        sx={{
                            bgcolor: '#14213D'
                        }}
                    >
                        <TableRow>
                            <TableCell
                                sx={{
                                    color: 'white',
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >
                                Number
                            </TableCell>
                            <TableCell
                                sx={{
                                    color: 'white',
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >
                                Morse Code
                            </TableCell>
                            <TableCell
                                sx={{
                                    color: 'white',
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >
                                Number
                            </TableCell>
                            <TableCell
                                sx={{
                                    color: 'white',
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            >
                                Morse Code
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows2.map((row) => (
                            <TableRow>
                                <TableCell
                                    component='th'
                                    scope='row'
                                    sx={{
                                        fontWeight: 'bold',
                                        textAlign: 'center'
                                    }}
                                >
                                    {row.character1}
                                </TableCell>
                                <TableCell
                                    component='th'
                                    scope='row'
                                    sx={{
                                        fontWeight: 'bold',
                                        textAlign: 'center'
                                    }}
                                >
                                    {row.morseCode1}
                                </TableCell>
                                <TableCell
                                    component='th'
                                    scope='row'
                                    sx={{
                                        fontWeight: 'bold',
                                        textAlign: 'center'
                                    }}
                                >
                                    {row.character2}
                                </TableCell>
                                <TableCell
                                    component='th'
                                    scope='row'
                                    sx={{
                                        fontWeight: 'bold',
                                        textAlign: 'center'
                                    }}
                                >
                                    {row.morseCode2}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </div>
    );
}

export default MorseCodeChart