import { App } from '../app.js';

// The URL fragment names what the editor shows: #new, or #<store>:<path> for a
// saved file, such as #local:/scratch.groovy. Opening one loads that file;
// showing a file updates the fragment without loading it again.

const decode = fragment => {
    try {
        return decodeURIComponent(fragment);
    } catch (e) {
        return fragment; // a stray % in a file name
    }
};

const currentFragment = () => decode(window.location.hash.replace(/^#/, ''));

// Percent-encodes a fragment so decoding it gives back exactly the same text,
// even for a name that itself contains an escape such as %20. Colons and
// slashes are left readable.
const encode = fragment => encodeURIComponent(fragment).replace(/%3A/gi, ':').replace(/%2F/gi, '/');

export class Router {

    start() {
        window.addEventListener('hashchange', this.onHashChange);
        this.load(currentFragment());
    }

    onHashChange = () => {
        const fragment = currentFragment();
        if (fragment !== this.fragment) {
            this.load(fragment);
        }
    };

    load(fragment) {
        this.fragment = fragment;
        const match = fragment.match(/^(.*?):(.*?)$/);
        if (match) {
            this.openFile(match[1], match[2]);
        } else {
            this.newFile();
        }
    }

    // Records the fragment first, so the hashchange it causes is not taken
    // for navigation.
    navigate(fragment) {
        this.fragment = fragment;
        window.location.hash = encode(fragment);
    }

    showFile(file) {
        this.navigate(`${file.store}:${file.id}`);
    }

    showNew() {
        this.navigate('new');
    }

    newFile() {
        App.getActiveCollection().fetchByStoreAndPath('local', '/'); // default
        App.execute('new');
    }

    openFile(store, name) {
        App.getActiveCollection().fetchByStoreAndPath('local', '/'); // default
        App.execute('openFile', store, name);
    }
}
