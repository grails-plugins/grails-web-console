import { App } from '../app.js';
import { request } from '../util/http.js';

/*
File store for files on the server.
*/

const METHODS = {read: 'GET', create: 'POST', update: 'PUT', delete: 'DELETE'};

export class RemoteFileStore {

    storeName = 'remote';

    displayName = 'Remote Storage';

    syncFile(method, file) {
        const url = file.isNew() ? App.createLink('file') : App.createLink('file', {path: file.get('id')});
        const json = method === 'create' || method === 'update' ? file.toJSON() : undefined;
        return request(url, {method: METHODS[method], json}).catch(error => {
            throw this.parseErrorMessage(error);
        });
    }

    syncCollection(collection) {
        const url = App.createLink('listFiles', {path: collection.getNormalizedPath() + '/'});
        return request(url);
    }

    parseCollection(collection, response) {
        collection.path = response.path; // path gets normalized
        return response.files;
    }

    parseErrorMessage(error) {
        let resp = null;
        try {
            resp = JSON.parse(error.responseText);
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
