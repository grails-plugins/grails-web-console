import { App } from '../../app/app.js';
import { File } from '../../app/entities/file-model.js';
import { LocalFileStore } from '../../app/entities/local-file-store.js';

describe('LocalFileStore', () => {
    let store;

    beforeEach(() => {
        store = new LocalFileStore('test');
        App.addFileStore(store);
        store.destroyAll();
    });

    afterEach(() => {
        App.removeFileStore(store);
    });

    it('should start with empty list', () => {
        expect(store.list().length).toBe(0);
    });

    it('should persist to localStorage', () => {
        const file = new File({name: 'test-name', text: 'test-text'});
        store.create(file);

        expect(store.list().length).toBe(1);

        store = new LocalFileStore('test');
        expect(store.list().length).toBe(1);
    });

    it('should work with sync', async () => {
        const file = new File({name: 'test-name', text: 'test-text'});
        file.store = 'local';

        expect(file.id).not.toBeDefined();
        spyOn(store, 'create').and.callThrough();
        await file.save();

        expect(store.list().length).toBe(1);
        expect(store.create).toHaveBeenCalled();
        expect(file.id).toBeDefined();

        file.set('name', 'different');
        expect(file.get('name')).toBe('different');

        spyOn(store, 'find').and.callThrough();
        await file.fetch();

        expect(store.find).toHaveBeenCalled();
        expect(file.get('name')).toBe('test-name');

        spyOn(store, 'update').and.callThrough();
        await file.save();

        expect(store.list().length).toBe(1);
        expect(store.update).toHaveBeenCalled();

        spyOn(store, 'destroy').and.callThrough();
        await file.destroy();

        expect(store.list().length).toBe(0);
        expect(store.destroy).toHaveBeenCalled();
    });

    it('rejects a file it does not have', async () => {
        const file = new File({id: '/missing.groovy'});
        file.store = 'local';
        await expectAsync(file.fetch()).toBeRejectedWith('File doesn\'t exist');
    });
});
