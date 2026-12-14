import { App } from '../app.js';
import { View } from '../util/view.js';
import { scripts } from './templates.js';

export class ScriptsView extends View {

    constructor(options) {
        super({
            ...options,
            template: scripts,
            className: 'scripts',
            events: {
                'click li .name a': 'onNameClick',
                'click li a.delete': 'onDeleteClick',
                'click ul.store a': 'onStoreClick',
                'click .up': 'onUpClick',
                'click .close-it': 'onCloseClick',
            },
        });

        this.lastPaths = {};

        this.showDelete = options.showDelete ?? true;
        this.showCollapse = options.showCollapse ?? true;

        this.listenTo(this.collection, 'fetching', () => {
            this.loading = true;
            this.error = false;
            this.render();
        });

        this.listenTo(this.collection, 'add remove reset', () => {
            this.loading = false;
            this.render();
        });

        this.listenTo(this.collection, 'error', () => {
            this.loading = false;
            this.error = true;
            this.render();
        });
    }

    onNameClick(event) {
        event.preventDefault();
        const fileId = $(event.currentTarget).closest('li').data('fileId');
        const file = this.collection.findById(fileId);

        if (file.isDirectory()) {
            this.collection.fetchByStoreAndPath(file.store, file.getAbsolutePath());
        } else {
            App.execute('showFile', file);
        }
    }

    onStoreClick(event) {
        event.preventDefault();
        this.lastPaths[this.collection.store] = this.collection.path;

        const store = $(event.currentTarget).data('store');
        let path = this.lastPaths[store];
        if (!path) {
            path = App.data.remoteFileStoreDefaultPath ?? '/';
        }

        this.collection.fetchByStoreAndPath(store, path);
    }

    onUpClick(event) {
        event.preventDefault();
        this.collection.up();
    }

    onDeleteClick(event) {
        event.preventDefault();
        const fileId = $(event.currentTarget).closest('li').data('fileId');
        const file = this.collection.findById(fileId);
        if (confirm('Are you sure you want to delete this file?')) {
            file.destroy().then(() => App.trigger('file:deleted', file), error => alert(error));
        }
    }

    onCloseClick(event) {
        event.preventDefault();
        App.execute('toggleScripts');
    }

    serializeData() {
        return {
            files: this.collection.toJSON(),
            path: this.collection.path,
            currentDir: this.collection.getCurrentDir(),
            hasParent: this.collection.hasParent(),
            currentStore: App.getFileStoreByName(this.collection.store).displayName,
            fileStores: App.getAllFileStores(),
            showDelete: this.showDelete,
            showCollapse: this.showCollapse,
            loading: this.loading,
            error: this.error,
        };
    }
}
