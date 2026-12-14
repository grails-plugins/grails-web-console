import { App } from '../../app/app.js';
import { FileCollection } from '../../app/entities/file-collection.js';

describe('FileCollection', () => {
    let collection;

    beforeEach(() => {
        collection = new FileCollection();
    });

    it('should sort correctly', () => {
        collection.add({type: 'file', name: 'aaa'});
        collection.add({type: 'file', name: 'xxx'});
        collection.add({type: 'dir', name: 'bbb'});
        collection.add({type: 'dir', name: 'zzz'});

        expect(collection.at(0).get('name')).toBe('bbb');
        expect(collection.at(1).get('name')).toBe('zzz');
        expect(collection.at(2).get('name')).toBe('aaa');
        expect(collection.at(3).get('name')).toBe('xxx');
    });

    it('should add store to models', () => {
        collection.store = 'test';
        collection.add({type: 'file', name: 'aaa'});

        expect(collection.at(0).store).toBe('test');
    });

    describe('fetching', () => {
        let answers, fakeStore;

        beforeEach(() => {
            // a store that answers each listing when the spec says so
            answers = {};
            fakeStore = {
                storeName: 'slow',
                syncCollection: c => new Promise((resolve, reject) => answers[c.path] = {resolve, reject}),
                parseCollection: (c, response) => response,
            };
            App.addFileStore(fakeStore);
        });

        afterEach(() => {
            App.removeFileStore(fakeStore);
        });

        it('keeps the latest listing when an earlier one answers last', async () => {
            const first = collection.fetchByStoreAndPath('slow', '/a/');
            const second = collection.fetchByStoreAndPath('slow', '/b/');

            answers['/b/'].resolve([{id: '/b/new.groovy', name: 'new.groovy', type: 'file'}]);
            await second;
            answers['/a/'].resolve([{id: '/a/old.groovy', name: 'old.groovy', type: 'file'}]);
            await first;

            expect(collection.toJSON().map(file => file.name)).toEqual(['new.groovy']);
            expect(collection.path).toBe('/b/');
        });

        it('ignores a late failure of an earlier listing', async () => {
            const error = jasmine.createSpy('error');
            collection.on('error', error);
            const first = collection.fetchByStoreAndPath('slow', '/a/');
            const second = collection.fetchByStoreAndPath('slow', '/b/');

            answers['/b/'].resolve([]);
            await second;
            answers['/a/'].reject('gone');
            await first;

            expect(error).not.toHaveBeenCalled();
        });
    });
});
