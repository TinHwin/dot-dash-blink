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
        self._morse = ""
        self._morse_buffer = ""
        self.possible_characters = ""
        self._morse_code = ""
        self._plain_text = ""

    def _morse_to_letter(self, morse_buffer):
        return REVERSE_MORSE_CODE_CHART.get(morse_buffer)

    def get_morse(self):
        return self._morse

    def set_morse(self, morse):
        self._morse = morse

    def reset_morse_buffer(self):
        self._morse_buffer = ""

    def get_morse_buffer(self):
        return self._morse_buffer

    def update_morse_buffer(self, morse):
        if morse == LETTER_GAP:
            decoded_letter = self._morse_to_letter(self._morse_buffer)

            if decoded_letter is None:
                self._morse_buffer = ""

                return None

            self._morse_code += self._morse_buffer
            self._morse_code += " "
            self._plain_text += decoded_letter

            self._morse_buffer = ""
        elif morse == WORD_GAP:
            self._morse_code += " / "
            self._plain_text += " "
        else:
            self._morse_buffer += morse

    def get_morse_code(self):
        return self._morse_code
    
    def get_plain_text(self):
        return self._plain_text

    def update_possible_characters(self):
        self._possible_characters = []

        for character, morse_code in MORSE_CODE_CHART.items():
            if morse_code.startswith(self._morse_buffer):
                self._possible_characters.append({
                    "character": character, 
                    "morse_code": morse_code
                    })

        return self._possible_characters