const { countBullsAndCows, validateInput, generateSecretNumber } = require('./game-logic.js');

describe('Подсчёт быков и коров', () => {
    test('обычный ход с быками, коровами и чужой цифрой', () => {
        expect(countBullsAndCows('1234', '1253')).toEqual({ bulls: 2, cows: 1 });
    });

    test('полное совпадение даёт четыре быка', () => {
        expect(countBullsAndCows('1234', '1234')).toEqual({ bulls: 4, cows: 0 });
    });

    test('все цифры на чужих позициях дают четыре коровы', () => {
        expect(countBullsAndCows('1234', '2341')).toEqual({ bulls: 0, cows: 4 });
    });

    test('без общих цифр результат равен нулю', () => {
        expect(countBullsAndCows('1234', '5678')).toEqual({ bulls: 0, cows: 0 });
    });

    test('одна общая цифра на чужой позиции даёт одну корову', () => {
        expect(countBullsAndCows('1234', '5671')).toEqual({ bulls: 0, cows: 1 });
    });

    test('ноль в начале считается обычной цифрой', () => {
        expect(countBullsAndCows('0123', '0124')).toEqual({ bulls: 3, cows: 0 });
    });
});

describe('Проверка хода', () => {
    test('принимает четыре уникальные цифры с нулём в начале', () => {
        expect(validateInput('0123')).toBe('');
    });

    test.each(['123', '12345'])('отклоняет ввод неправильной длины: %s', (input) => {
        expect(validateInput(input)).toBe('Введите ровно 4 цифры.');
    });

    test('отклоняет ввод, содержащий букву', () => {
        expect(validateInput('12a4')).toBe('Разрешены только цифры.');
    });

    test('отклоняет повторяющиеся цифры', () => {
        expect(validateInput('1123')).toBe('Все цифры должны быть уникальными.');
    });

    test('сообщает об ошибке, если передано не строковое значение', () => {
        expect(validateInput(null)).toBe('Введите ровно 4 цифры.');
    });
});

test('генератор выбирает четыре разные цифры и сохраняет начальный ноль', () => {
    const random = jest.spyOn(Math, 'random').mockReturnValue(0);

    try {
        expect(generateSecretNumber()).toBe('0123');
    } finally {
        random.mockRestore();
    }
});
