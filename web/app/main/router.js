import { App } from '../app.js';

export const Router = Backbone.Router.extend({

    initialize() {
        this.route('*path', 'newFile');
        this.route('new', 'newFile');
        this.route(/^(.*?):(.*?)$/, 'openFile');
    },

    showFile(file) {
        this.navigate(`${file.store}:${file.id}`);
    },

    showNew() {
        this.navigate('new');
    },

    newFile() {
        App.getActiveCollection().fetchByStoreAndPath('local', '/'); // default
        App.execute('new');
    },

    openFile(store, name) {
        App.getActiveCollection().fetchByStoreAndPath('local', '/'); // default
        App.execute('openFile', store, name);
    },
});
