import { App } from '../../app/app.js';
import { FileCollection } from '../../app/entities/file-collection.js';
import { LocalFileStore } from '../../app/entities/local-file-store.js';
import { ScriptsView } from '../../app/files/scripts-view.js';

describe('ScriptsView', () => {
    let store, collection, view;

    beforeEach(async () => {
        store = new LocalFileStore('test');
        App.addFileStore(store);
        store.destroyAll();
        store.data = {
            '/a "b" <c>.groovy': {id: '/a "b" <c>.groovy', name: 'a "b" <c>.groovy', path: '/', text: 'x', type: 'file'},
        };
        collection = new FileCollection();
        view = new ScriptsView({collection});
        document.body.append(view.render().el);
        await collection.fetchByStoreAndPath('local', '/');
    });

    afterEach(() => {
        App.removeFileStore(store);
        view.destroy();
    });

    it('opens the file whose name was clicked', () => {
        spyOn(App, 'execute');
        view.$('ul.files li .name a').click();
        expect(App.execute).toHaveBeenCalledWith('showFile', collection.at(0));
        expect(collection.at(0).id).toBe('/a "b" <c>.groovy');
    });

    it('deletes the file after asking', () => {
        spyOn(window, 'confirm').and.returnValue(true);
        view.$('ul.files li a.delete').click();
        expect(window.confirm).toHaveBeenCalled();
        expect(collection.length).toBe(0);
        expect(store.data).toEqual({});
    });

    it('re-renders as the collection loads', () => {
        collection.trigger('fetching');
        expect(view.$('.loading')).not.toBeNull();
        collection.trigger('error');
        expect(view.$('.bi-exclamation-triangle')).not.toBeNull();
    });
});
