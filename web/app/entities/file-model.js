import { App } from '../app.js';
import { Model } from '../util/model.js';
import { Path } from '../util/path.js';

// A script, or a directory, in one of the file stores. `store` names the
// store; fetch, save and destroy go through it and resolve once it has
// answered, rejecting with the store's error message.
export class File extends Model {

    constructor(attributes = {}) {
        super({text: App.data.newFileText ?? '', ...attributes});
    }

    getAbsolutePath() {
        return this.id;
    }

    getParent() {
        return Path.getParent(this.id);
    }

    isDirectory() {
        return this.get('type') === 'dir';
    }

    isFile() {
        return this.get('type') === 'file';
    }

    isNew() {
        return this.id == null;
    }

    fetch() {
        return this.sync('read').then(attributes => {
            this.set(attributes);
            return this;
        });
    }

    save() {
        return this.sync(this.isNew() ? 'create' : 'update').then(attributes => {
            this.set(attributes);
            return this;
        });
    }

    // Leaves its collection straight away, without waiting for the store
    destroy() {
        this.trigger('destroy', this);
        this.collection?.remove(this);
        return this.sync('delete').then(() => this);
    }

    // The callers report a rejection, so this only rejects
    sync(method) {
        const fileStore = App.getFileStoreByName(this.store);
        if (!fileStore) {
            return Promise.reject(`Invalid store: ${this.store}`);
        }
        return fileStore.syncFile(method, this);
    }
}

export const getFile = (store, path) => {
    const file = new File({id: path});
    file.store = store;
    return file.fetch();
};
