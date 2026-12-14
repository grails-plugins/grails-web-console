import { App } from '../app.js';

/*
File store for files on the server.
*/
export class RemoteFileStore {

    storeName = 'remote';

    displayName = 'Remote Storage';

    syncFile(method, file, options) {
        const url = file.isNew() ? App.createLink('file') : App.createLink('file', {path: file.get('id')});
        return Backbone.sync(method, file, _.extend({url}, options)).then(null, this.parseErrorMessage);
    }

    syncCollection(method, collection, options) {
        const url = App.createLink('listFiles', {path: collection.getNormalizedPath() + '/'});
        return Backbone.sync(method, collection, _.extend({url}, options));
    }

    parseCollection(collection, response, options) {
        collection.path = response.path; // path gets normalized
        return response.files;
    }

    parseErrorMessage(jqxhr) {
        let resp = null;
        try {
            resp = JSON.parse(jqxhr.responseText);
        } catch (ex) {
            // not JSON
        }
        return resp?.error ?? 'An error occurred.';
    }
}

// Initialize remote file store when app starts (if enabled)
export const initRemoteFileStore = options => {
    if (options.remoteFileStoreEnabled) {
        App.addFileStore(new RemoteFileStore());
    }
};
