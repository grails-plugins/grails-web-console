import { App } from '../../app/app.js';
import { FileCollection } from '../../app/entities/file-collection.js';
import { LocalFileStore } from '../../app/entities/local-file-store.js';
import { Settings } from '../../app/entities/settings-model.js';
import { FilesSectionView } from '../../app/files/files-section-view.js';

describe('FilesSectionView', () => {
    let store, view;

    beforeEach(() => {
        store = new LocalFileStore('test');
        App.addFileStore(store);
        store.destroyAll();

        App.settings = new Settings();

        view = new FilesSectionView({collection: new FileCollection()});
    });

    afterEach(() => {
        App.removeFileStore(store);

        view.destroy();
    });

    it('should render', () => {
        document.body.append(view.render().el);
        expect(view.el).toHaveClass('files-section-view');
    });

    it('should update name', () => {
        document.body.append(view.render().el);
        view.setName('test');
        expect(view.$('input.file-name').value).toBe('test');
    });
});
