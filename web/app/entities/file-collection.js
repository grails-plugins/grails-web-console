import { App } from '../app.js';
import { Path } from '../util/path.js';
import { File } from './file-model.js';

export const FileCollection = Backbone.Collection.extend({

    // a function, not a method: Backbone reads model.prototype.idAttribute
    model: function (attrs, options) {
        const file = new File(attrs, options);
        file.store = options.collection.store;
        return file;
    },

    comparator(file) {
        return file.get('type') + file.get('name');
    },

    store: 'local',

    path: '/',

    fetchByStoreAndPath(store, path) {
        this.store = store;
        this.path = path;
        this.trigger('fetching');
        return this.fetch({reset: true});
    },

    up() {
        return this.fetchByStoreAndPath(this.store, this.getParent());
    },

    getParent() {
        return Path.getParent(this.path);
    },

    hasParent() {
        return Path.hasParent(this.path);
    },

    getCurrentDir() {
        return Path.getCurrentDir(this.path);
    },

    getNormalizedPath() {
        return Path.getNormalized(this.path);
    },

    sync(method, collection, options) {
        return App.getFileStoreByName(this.store).syncCollection(method, collection, options);
    },

    parse(response, options) {
        return App.getFileStoreByName(this.store).parseCollection(this, response, options);
    },
});
