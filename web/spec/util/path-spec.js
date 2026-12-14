import { Path } from '../../app/util/path.js';

describe('Path', () => {

    it('should return correct hasParent', () => {
        const data = {
            '/': false,
            '/aaa': true,
            '/aaa/': true,
            '/aaa/bbb': true,
            'C:/': false,
            'C:/aaa': true,
        };

        for (const [path, expected] of Object.entries(data)) {
            expect(Path.hasParent(path)).toBe(expected);
        }
    });

    it('should return correct getParent', () => {
        const data = {
            '/': null,
            '/aaa': '/',
            '/aaa/': '/',
            '/aaa/bbb': '/aaa/',
            '/aaa/bbb/ccc': '/aaa/bbb/',
            'C:/': null,
            'C:/aaa': 'C:/',
        };

        for (const [path, expected] of Object.entries(data)) {
            expect(Path.getParent(path)).toBe(expected);
        }
    });

    it('should return correct getCurrentDir', () => {
        const data = {
            '/': '',
            '/aaa': 'aaa',
            '/aaa/': 'aaa',
            '/aaa/bbb': 'bbb',
            'C:/  ': 'C:',
            'C:/aaa': 'aaa',
            'C:/aaa/bbb': 'bbb',
        };

        for (const [path, expected] of Object.entries(data)) {
            expect(Path.getCurrentDir(path)).toBe(expected);
        }
    });
});
