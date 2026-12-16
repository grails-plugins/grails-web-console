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

// Each history entry the console makes records its position, so a back or
// forward the user cancels can be undone by moving the same distance the
// other way.
const positionOf = state => state?.consolePosition;

export class Router {

    position = 0;

    start() {
        this.position = positionOf(window.history.state) ?? 0;
        this.mark(this.position);
        window.addEventListener('hashchange', this.onHashChange);
        this.load(currentFragment());
    }

    mark(position) {
        window.history.replaceState({...window.history.state, consolePosition: position}, '');
    }

    // Back, forward or an edited URL. Leaving a file with unsaved changes asks
    // first, and if the answer is no, the URL is put back to match the editor.
    onHashChange = () => {
        const fragment = currentFragment();
        if (fragment === this.fragment) {
            return;
        }
        const position = positionOf(window.history.state);
        if (!App.okToCloseCurrentFile()) {
            if (position !== undefined) {
                // back to the entry the editor still shows; its fragment is
                // this.fragment, so that hashchange is ignored
                window.history.go(this.position - position);
            } else {
                window.history.replaceState(null, '', `#${encode(this.fragment ?? '')}`);
                this.mark(this.position);
            }
            return;
        }
        if (position === undefined) {
            this.mark(++this.position); // a URL typed or pasted in
        } else {
            this.position = position;
        }
        this.load(fragment);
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
        if (window.location.hash.replace(/^#/, '') !== encode(fragment)) {
            window.location.hash = encode(fragment);
            this.mark(++this.position);
        }
    }

    showFile(file) {
        this.navigate(`${file.store}:${file.id}`);
    }

    showNew() {
        this.navigate('new');
    }

    // Reached only once leaving the current file is settled
    newFile() {
        App.getActiveCollection().fetchByStoreAndPath('local', '/'); // default
        App.execute('new', {confirmed: true});
    }

    openFile(store, name) {
        App.getActiveCollection().fetchByStoreAndPath('local', '/'); // default
        App.execute('openFile', store, name);
    }
}
