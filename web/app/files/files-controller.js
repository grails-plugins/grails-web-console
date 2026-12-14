import { App } from '../app.js';
import { FileCollection } from '../entities/file-collection.js';
import { Emitter } from '../util/events.js';
import { Modal } from '../util/modal.js';
import { FilesSectionView } from './files-section-view.js';
import { ScriptsView } from './scripts-view.js';

export class Controller extends Emitter {

    constructor() {
        super();
        this.collection = new FileCollection();

        this.listenTo(App, 'file:created', file => {
            this.fetchScripts(file.store, file.getParent());
        });

        this.scriptsView = new ScriptsView({
            collection: this.collection,
        });
    }

    fetchScripts(store, path) {
        return this.collection.fetchByStoreAndPath(store, path);
    }

    // Resolves with the file to save, or nothing if the dialog is dismissed
    promptForNewFile(store, path) {
        const collection = new FileCollection();

        const view = new FilesSectionView({
            collection,
        });

        collection.fetchByStoreAndPath(store, path);

        Modal.showInModal(view, {
            draggable: true,
            resizable: true,
        });

        view.$el.find('.file-name').focus();

        return new Promise(resolve => {
            view.on('save', file => {
                resolve(file);
                view.destroy();
            });

            view.on('destroy', () => resolve());
        });
    }
}
