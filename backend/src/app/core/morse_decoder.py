DOT = "."
DASH = "-"

LETTER_GAP = " "
WORD_GAP = "/"

MORSE_CODE_CHART = {
    # Letters (A-Z)
    "A": ".-",
    "B": "-...",
    "C": "-.-.",
    "D": "-..",
    "E": ".",
    "F": "..-.",
    "G": "--.",
    "H": "....",
    "I": "..",
    "J": ".---",
    "K": "-.-",
    "L": ".-..",
    "M": "--",
    "N": "-.",
    "O": "---",
    "P": ".--.",
    "Q": "--.-",
    "R": ".-.",
    "S": "...",
    "T": "-",
    "U": "..-",
    "V": "...-",
    "W": ".--",
    "X": "-..-",
    "Y": "-.--",
    "Z": "--..",

    # Numbers (0-9)
    "0": "-----",
    "1": ".----",
    "2": "..---",
    "3": "...--",
    "4": "....-",
    "5": ".....",
    "6": "-....",
    "7": "--...",
    "8": "---..",
    "9": "----."
}

REVERSE_MORSE_CODE_CHART = {
    morse: letter
    for letter, morse in MORSE_CODE_CHART.items()
}

class MorseDecoder:
    def __init__(self):
        self._morse_buffer = ""

        self._encoded_str = ""
        self._decoded_str = ""

    def _morse_to_letter(self, morse_buffer):
        return REVERSE_MORSE_CODE_CHART.get(morse_buffer)

    def get_morse_buffer(self):
        return self._morse_buffer

    def update_morse_buffer(self, morse):
        if morse == LETTER_GAP:
            decoded_letter = self._morse_to_letter(self._morse_buffer)

            if decoded_letter is None:
                self._morse_buffer = ""

                return None

            self._decoded_str += decoded_letter

            self._morse_buffer = ""
        elif morse == WORD_GAP:
            self._decoded_str += " "
        else:
            self._morse_buffer += morse

    def encode_str(self, letter):
        pass

    def get_decoded_str(self):
        return self._decoded_str
    
    def decode_str(self, letter):
        pass