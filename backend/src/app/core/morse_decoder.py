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
    morse_code: character
    for character, morse_code in MORSE_CODE_CHART.items()
}

class MorseDecoder:
    def __init__(self):
        self._is_previous_morse_a_word_gap = False
        self._current_morse = ""
        self._morse_buffer = ""
        self._possible_characters = ""
        self._morse_code = ""
        self._plain_text = ""

    def _morse_to_letter(self):
        return REVERSE_MORSE_CODE_CHART.get(self._morse_buffer)

    def get_current_morse(self):
        return self._current_morse

    def set_current_morse(self, current_morse):
        self._current_morse = current_morse

    def reset_morse_buffer(self):
        self._morse_buffer = ""

    def get_morse_buffer(self):
        return self._morse_buffer

    def update_morse_buffer(self, current_morse):
        if current_morse == LETTER_GAP:
            decoded_character = self._morse_to_letter()

            if decoded_character is None:
                self._morse_buffer = ""

                return

            self._is_previous_morse_a_word_gap = False
            self._morse_code += self._morse_buffer + " "
            self._plain_text += decoded_character
            self._morse_buffer = ""
        elif current_morse == WORD_GAP:
            decoded_character = self._morse_to_letter()

            if decoded_character is None:
                self._morse_buffer = ""
            else:
                self._morse_code += self._morse_buffer
                self._plain_text += decoded_character
                self._morse_buffer = ""

            if decoded_character is not None:
                self._is_previous_morse_a_word_gap = True
                self._morse_code += " / "
                self._plain_text += " "
            else:
                if self._is_previous_morse_a_word_gap == False and self._morse_code != "":
                    self._is_previous_morse_a_word_gap = True
                    self._morse_code += " / "
                    self._plain_text += " "
                else:
                    return
        else:
            self._is_previous_morse_a_word_gap = False
            self._morse_buffer += current_morse

    def get_possible_characters(self):
        return self._possible_characters

    def update_possible_characters(self):
        self._possible_characters = []

        for character, morse_code in MORSE_CODE_CHART.items():
            if morse_code.startswith(self._morse_buffer):
                self._possible_characters.append({
                    "character": character,
                    "morseCode": morse_code
                })

    def reset_morse_code_and_plain_text(self):
        self._morse_code = ""
        self._plain_text = ""

    def get_morse_code(self):
        return self._morse_code

    def get_plain_text(self):
        return self._plain_text