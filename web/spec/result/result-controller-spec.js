import { History } from '../../app/result/result-controller.js';

describe('History', () => {
    let history;

    beforeEach(() => {
        history = new History();
    });

    it('should return correct prev or next', () => {
        history.add('a');
        expect(history.getPrev()).toBe('a');
        expect(history.getPrev()).toBe('a');

        history.add('b');
        expect(history.getPrev()).toBe('b');
        expect(history.getPrev()).toBe('a');
        expect(history.getPrev()).toBe('a');
        expect(history.getNext()).toBe('b');
        expect(history.getNext()).toBe('');
        expect(history.getNext()).toBe('');
    });
});
