import { padRight, snakeToCamel } from '../../app/util/util.js';

describe('util', () => {

    it('can snakeToCamel()', () => {
        const data = {
            'xxx': 'xxx',
            'xxx_yyy': 'xxxYyy',
            'xxx_yyy_zzz': 'xxxYyyZzz',
            'camelCase': 'camelCase',
        };

        for (const [input, expected] of Object.entries(data)) {
            expect(snakeToCamel(input)).toBe(expected);
        }
    });

    it('can padRight()', () => {
        expect(padRight('x', 10)).toBe('x         ');
        expect(padRight('xxxxxxxxxx', 10)).toBe('xxxxxxxxxx');
        expect(padRight('x', 10, 'y')).toBe('xyyyyyyyyy');
    });
});
