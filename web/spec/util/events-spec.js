import { Emitter } from '../../app/util/events.js';

describe('Emitter', () => {

    it('calls handlers with the arguments, in order, with the given context', () => {
        const emitter = new Emitter();
        const calls = [];
        const context = {name: 'ctx'};
        emitter.on('a', function (x, y) { calls.push(['first', this, x, y]); });
        emitter.on('a', function (x) { calls.push(['second', this, x]); }, context);
        emitter.trigger('a', 1, 2);
        expect(calls).toEqual([['first', emitter, 1, 2], ['second', context, 1]]);
    });

    it('takes space-separated event names', () => {
        const emitter = new Emitter();
        const seen = [];
        emitter.on('add remove', name => seen.push(name));
        emitter.trigger('add', 'a');
        emitter.trigger('remove', 'r');
        emitter.trigger('reset', 'x');
        expect(seen).toEqual(['a', 'r']);
    });

    it('removes handlers by name, callback or context', () => {
        const emitter = new Emitter();
        const spy = jasmine.createSpy('spy');
        const other = jasmine.createSpy('other');
        const context = {};
        emitter.on('a', spy, context);
        emitter.on('a', other);
        emitter.off('a', spy);
        emitter.trigger('a');
        expect(spy).not.toHaveBeenCalled();
        expect(other).toHaveBeenCalledTimes(1);

        emitter.on('b', spy, context);
        emitter.off(null, null, context);
        emitter.trigger('b');
        expect(spy).not.toHaveBeenCalled();

        emitter.off();
        emitter.trigger('a');
        expect(other).toHaveBeenCalledTimes(1);
    });

    it('lets a handler unsubscribe while the event is dispatched', () => {
        const emitter = new Emitter();
        const second = jasmine.createSpy('second');
        const first = () => emitter.off('a', first);
        emitter.on('a', first);
        emitter.on('a', second);
        emitter.trigger('a');
        expect(second).toHaveBeenCalledTimes(1);
    });

    it('stops listening to one emitter, keeping the rest', () => {
        const listener = new Emitter();
        const a = new Emitter();
        const b = new Emitter();
        const spy = jasmine.createSpy('spy');
        listener.listenTo(a, 'x', spy);
        listener.listenTo(b, 'x', spy);
        listener.stopListening(a);
        a.trigger('x');
        b.trigger('x');
        expect(spy).toHaveBeenCalledTimes(1);
        expect(listener._listening.map(l => l.other)).toEqual([b]);
    });

    it('undoes every listenTo with stopListening', () => {
        const listener = new Emitter();
        const source = new Emitter();
        const spy = jasmine.createSpy('spy');
        listener.listenTo(source, 'a b', spy);
        source.trigger('a');
        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy.calls.mostRecent().object).toBe(listener);

        listener.stopListening();
        source.trigger('a');
        source.trigger('b');
        expect(spy).toHaveBeenCalledTimes(1);
    });
});
