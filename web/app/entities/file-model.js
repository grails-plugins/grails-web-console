import { App } from '../app.js';
import { Path } from '../util/path.js';

export const File = Backbone.Model.extend({

    defaults() {
        return {text: App.data.newFileText ?? ''};
    },

    getAbsolutePath() {
        return this.id;
    },

    getParent() {
        return Path.getParent(this.id);
    },

    isDirectory() {
        return this.get('type') === 'dir';
    },

    isFile() {
        return this.get('type') === 'file';
    },

    sync(method, file, options) {
        const fileStore = App.getFileStoreByName(this.store);
        if (fileStore) {
            return fileStore.syncFile(method, file, options);
        } else {
            alert(`Invalid store: ${this.store}`);
        }
    },
});

export const getFile = (store, path) => {
    const file = new File({id: path});
    file.store = store;
    return file.fetch().then(() => file);
};
