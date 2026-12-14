import { App } from '../app.js';
import { FileCollection } from './file-collection.js';

/*
File store that uses localStorage.
*/
export class LocalFileStore {

    storeName = 'local';

    displayName = 'Local Storage';

    constructor(name) {
        this.name = name;
        this._load();
    }

    syncFile(method, file, options) {
        return this.sync(method, file, options);
    }

    syncCollection(method, collection, options) {
        return this.sync(method, collection, options);
    }

    parseCollection(collection, response, options) {
        return response;
    }

    list() {
        return new FileCollection(this.fetch());
    }

    fetch() {
        return _.values(this.data);
    }

    find(file) {
        return this.data[file.id];
    }

    create(file) {
        file.set('lastModified', new Date().getTime());
        file.set('id', file.get('path') + file.get('name'));
        this.data[file.id] = file.toJSON();
        this._save();
        return file.toJSON();
    }

    update(file) {
        file.set('lastModified', new Date().getTime());
        this.data[file.id] = file.toJSON();
        this._save();
        return file.toJSON();
    }

    destroy(file) {
        delete this.data[file.id];
        this._save();
        return file.toJSON();
    }

    destroyAll() {
        this.data = {};
        localStorage.removeItem(this.name);
    }

    _save() {
        localStorage.setItem(this.name, JSON.stringify(this.data));
    }

    _load() {
        const store = localStorage.getItem(this.name);
        try {
            this.data = JSON.parse(store) ?? {};
        } catch (e) {
            this.data = {};
        }
        for (const file of Object.values(this.data)) {
            file.type = 'file';
        }
    }

    sync(method, file, options) {
        let resp;
        switch (method) {
            case 'read':
                resp = file.id ? this.find(file) : this.fetch();
                break;
            case 'create':
                resp = this.create(file); // save
                break;
            case 'update':
                resp = this.update(file); // save
                break;
            case 'delete':
                resp = this.destroy(file);
                break;
        }

        const dfd = $.Deferred();

        if (resp) {
            dfd.resolveWith(this, [resp]);
            options?.success?.(resp);
        } else {
            dfd.rejectWith(this, ['File doesn\'t exist']);
            options?.error?.('File doesn\'t exist');
        }

        return dfd;
    }
}

// Initialize local file store when app starts
export const initLocalFileStore = () => {
    App.addFileStore(new LocalFileStore('gconsole.files'));
};
