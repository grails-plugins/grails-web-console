export const snakeToCamel = s => s.replace(/(_\w)/g, m => m[1].toUpperCase());

export const padRight = (s, length, padChar = ' ') => {
    while (s.length < length) {
        s = s + padChar;
    }
    return s;
};
