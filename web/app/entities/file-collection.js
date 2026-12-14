import { App } from '../app.js';
import { Collection } from '../util/model.js';
import { Path } from '../util/path.js';
import { File } from './file-model.js';

// The files of one directory of one store, directories first. Fetching fires
// fetching, then reset with the listing, or error if the store fails — which
// the listing shows, so the promise resolves either way.
export class FileCollection extends Collection {

    store = 'local';

    path = '/';

    constructor(models = []) {
        super([], {comparator: file => file.get('type') + file.get('name')});
        // after super(), so the models are built with this.store
        this.reset(models);
    }

    createModel(attributes) {
        const file = new File(attributes);
        file.store = this.store;
        return file;
    }

    fetchByStoreAndPath(store, path) {
        this.store = store;
        this.path = path;
        this.trigger('fetching');
        const fileStore = App.getFileStoreByName(this.store);
        return fileStore.syncCollection(this)
            .then(response => this.reset(fileStore.parseCollection(this, response)))
            .catch(error => {
                this.trigger('error', this, error);
            });
    }

    up() {
        return this.fetchByStoreAndPath(this.store, this.getParent());
    }

    getParent() {
        return Path.getParent(this.path);
    }

    hasParent() {
        return Path.hasParent(this.path);
    }

    getCurrentDir() {
        return Path.getCurrentDir(this.path);
    }

    getNormalizedPath() {
        return Path.getNormalized(this.path);
    }
}
