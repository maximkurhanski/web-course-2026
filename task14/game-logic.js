const CODE_LENGTH = 4;

function generateSecretNumber() {
    const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    let code = '';

    for (let i = 0; i < CODE_LENGTH; i++) {
        const index = Math.floor(Math.random() * digits.length);
        code += digits[index];
        digits.splice(index, 1);
    }

    return code;
}

function validateInput(input) {
    if (typeof input !== 'string' || input.length !== CODE_LENGTH) {
        return `Введите ровно ${CODE_LENGTH} цифры.`;
    }
    if (!/^\d+$/.test(input)) {
        return 'Разрешены только цифры.';
    }
    if (new Set(input).size !== CODE_LENGTH) {
        return 'Все цифры должны быть уникальными.';
    }

    return '';
}

function countBullsAndCows(secret, guess) {
    let bulls = 0;
    let cows = 0;

    for (let i = 0; i < secret.length; i++) {
        if (guess[i] === secret[i]) {
            bulls++;
        } else if (secret.includes(guess[i])) {
            cows++;
        }
    }

    return { bulls, cows };
}

if (typeof module !== 'undefined') {
    module.exports = { generateSecretNumber, validateInput, countBullsAndCows };
}
