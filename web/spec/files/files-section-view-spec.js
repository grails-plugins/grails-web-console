import { App } from '../../app/app.js';
import { FileCollection } from '../../app/entities/file-collection.js';
import { LocalFileStore } from '../../app/entities/local-file-store.js';
import { Settings } from '../../app/entities/settings-model.js';
import { FilesSectionView } from '../../app/files/files-section-view.js';

describe('FilesSectionView', () => {
    let store, view, $el;

    beforeEach(() => {
        store = new LocalFileStore('test');
        App.addFileStore(store);
        store.destroyAll();

        App.settings = new Settings();

        $el = $('<div></div>').appendTo('body');
        view = new FilesSectionView({collection: new FileCollection()});
    });

    afterEach(() => {
        App.removeFileStore(store);

        view.destroy();
        $el.remove();
    });

    it('should render', () => {
        $el.append(view.render().$el);
        expect(view.el).toHaveClass('files-section-view');
    });

    it('should update name', () => {
        $el.append(view.render().$el);
        view.setName('test');
        expect(view.$('input.file-name').val()).toBe('test');
    });
});
