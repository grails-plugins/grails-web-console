import { Collection, Model } from '../../app/util/model.js';

describe('Model', () => {

    it('fires change events only for attributes that changed', () => {
        const model = new Model({a: 1, b: 2});
        const events = [];
        model.on('change:a', (m, value) => events.push(['a', m, value]));
        model.on('change:b', (m, value) => events.push(['b', m, value]));
        model.on('change', m => events.push(['change', m]));

        model.set({a: 1, b: 3});
        expect(events).toEqual([['b', model, 3], ['change', model]]);

        events.length = 0;
        model.set('a', 1);
        expect(events).toEqual([]);
    });

    it('takes its id from the id attribute and copies itself for toJSON', () => {
        const model = new Model({id: '/x', name: 'x'});
        expect(model.id).toBe('/x');
        const json = model.toJSON();
        json.name = 'changed';
        expect(model.get('name')).toBe('x');
    });
});

describe('Collection', () => {

    it('keeps models sorted by its comparator and fires add', () => {
        const collection = new Collection([], {comparator: model => model.get('name')});
        const added = jasmine.createSpy('add');
        collection.on('add', added);
        collection.add({name: 'b'});
        const a = collection.add(new Model({name: 'a'}));
        expect(collection.toJSON()).toEqual([{name: 'a'}, {name: 'b'}]);
        expect(added).toHaveBeenCalledWith(a, collection);
        expect(a.collection).toBe(collection);
    });

    it('removes and resets, with events', () => {
        const collection = new Collection([{id: 1}, {id: 2}]);
        const removed = jasmine.createSpy('remove');
        const reset = jasmine.createSpy('reset');
        collection.on('remove', removed);
        collection.on('reset', reset);

        const first = collection.findById(1);
        collection.remove(first);
        expect(removed).toHaveBeenCalledWith(first, collection);
        expect(collection.length).toBe(1);

        collection.reset([{id: 3}]);
        expect(reset).toHaveBeenCalledWith(collection);
        expect(collection.at(0).id).toBe(3);
    });
});
