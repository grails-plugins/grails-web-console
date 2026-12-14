import { Controller as EditorController } from './editor/editor-controller.js';
import { chromeFor } from './editor/themes.js';
import { getFile } from './entities/file-model.js';
import { initLocalFileStore } from './entities/local-file-store.js';
import { initRemoteFileStore } from './entities/remote-file-store.js';
import { getSettings } from './entities/settings-model.js';
import { Controller as FilesController } from './files/files-controller.js';
import { ContentView } from './main/content-view.js';
import { HeaderView } from './main/header-view.js';
import { HelpView } from './main/help-view.js';
import { Router } from './main/router.js';
import { Controller as ResultController } from './result/result-controller.js';
import { $, fadeIn, fadeOut } from './util/dom.js';
import { Emitter } from './util/events.js';
import { Keys } from './util/keys.js';
import { snakeToCamel } from './util/util.js';

// Attaches a rendered view to the page, then tells it so: some views can only
// measure themselves once they are in the document.
const mount = (selector, view) => {
    $(selector).append(view.render().el);
    view.onAttach?.();
    return view;
};

// The console itself: the configuration index.gsp passes to start(), the file
// stores, the three controllers and the commands the views send through
// execute().
class ConsoleApp extends Emitter {

    fileStores = {};

    start(options = {}) {
        this.data = options || {};

        for (const [k, v] of Object.entries(this.data)) {
            this.data[snakeToCamel(k)] = v;
        }

        // Initialize file stores
        initLocalFileStore();
        initRemoteFileStore(this.data);

        // mixed content check for #36
        if (window.location.protocol === 'https:' && this.data.baseUrl.indexOf('http:') === 0) {
            this.data.baseUrl = this.data.baseUrl.replace('http:', 'https:');
        }

        const modifier = navigator.userAgent.indexOf('Mac OS X') !== -1 ? '⌘' : 'Ctrl';
        this.data.shortcuts = {};
        this.data.shortcuts[`${modifier}-enter`] = 'Execute';
        this.data.shortcuts[`${modifier}-s`] = 'Save';
        this.data.shortcuts['Esc'] = 'Clear output';

        this.settings = getSettings();
        this.editorController = new EditorController();
        this.filesController = new FilesController();
        this.resultController = new ResultController();
        this.router = new Router();

        this.contentView = mount('#main-content', new ContentView({
            editorView: this.editorController.editorView,
            resultsView: this.resultController.resultsView,
            scriptsView: this.filesController.scriptsView,
        }));
        this.contentView.refresh();

        this.helpView = mount('#health-region', new HelpView());
        this.helpView.on('toggle:help', () => this.handleHelp());

        this.on('file:deleted', this.onFileDeleted);

        mount('#header', new HeaderView());

        this._initKeybindings();

        this.showTheme();
        this.settings.on('change:theme', this.showTheme, this);

        this.router.start();
        document.body.style.visibility = 'visible';
    }

    execute(command, ...args) {
        switch (command) {
            case 'save': return this.handleSave();
            case 'saveAs': return this.handleSaveAs();
            case 'new': return this.handleNew(...args);
            case 'execute': return this.handleExecute();
            case 'clear': return this.handleClear();
            case 'help': return this.handleHelp();
            case 'openFile': return this.handleOpenFile(...args);
            case 'showFile': return this.handleShowFile(...args);
            case 'toggleScripts': return this.handleToggleScripts();
            case 'toggleResults': return this.handleToggleResults();
        }
    }

    handleExecute() {
        const input = this.editorController.getValue();
        this.resultController.execute(input);
    }

    handleClear() {
        this.resultController.clear();
    }

    handleNew({confirmed = false} = {}) {
        if (confirmed || this.okToCloseCurrentFile()) {
            this.router.showNew();
            this.editorController.newFile();
        }
    }

    okToCloseCurrentFile() {
        return !App.settings.get('editor.warnBeforeExit') || !this.editorController.isDirty() || confirm('Are you sure? You have unsaved changes.');
    }

    handleSave() {
        this.editorController.save();
    }

    handleSaveAs() {
        const text = this.editorController.getValue();
        let store, path;

        if (this.editorController.file.isNew()) {
            const collection = this.getActiveCollection();
            store = collection.store;
            path = collection.path;
        } else {
            const file = this.getActiveFile();
            store = file.store;
            path = file.getParent();
        }

        this.filesController.promptForNewFile(store, path).then(file => {
            if (file) {
                file.set('text', text);

                this.savingOn();
                file.save().then(() => {
                    this.savingOff();
                    this.editorController.showFile(file);
                    this.router.showFile(file);
                    this.trigger('file:created', file);
                }, error => this.saveFailed(error));
            }
        });
    }

    saveFailed(error) {
        this.savingOff();
        alert(error);
    }

    getActiveFile() {
        return this.editorController.file;
    }

    getActiveCollection() {
        return this.filesController.collection;
    }

    handleHelp() {
        $('#health-region').classList.toggle('d-none');
    }

    handleOpenFile(store, name) {
        getFile(store, name).then(file => {
            if (file.isDirectory()) {
                this.filesController.fetchScripts(file.store, file.getAbsolutePath());
                this.editorController.newFile();
            } else {
                this.filesController.fetchScripts(file.store, file.getParent());
                this.editorController.showFile(file);
            }
        }, error => {
            alert(error);
            this.editorController.newFile();
        });
    }

    handleShowFile(file) {
        if (this.okToCloseCurrentFile()) {
            file.fetch().then(() => {
                this.editorController.showFile(file);
                this.router.showFile(file);
            }, error => alert(error));
        }
    }

    handleToggleScripts() {
        this.settings.toggle('layout.west.isClosed');
        this.settings.save();
    }

    handleToggleResults() {
        this.contentView.toggleResults();
    }

    onFileDeleted(file) {
        if (this.getActiveFile().id === file.id) {
            this.router.showNew();
            this.editorController.newFile();
        }
    }

    _initKeybindings() {
        // Document-wide so the shortcuts work with focus anywhere — the scripts
        // panel, nothing at all. Keys applies the two guards: not while typing in
        // a field, and not for keys the editor's own keymap already handled.
        Keys.global(event => event.key === 'Enter' && Keys.mod(event), () => {
            this.execute('execute');
        });

        Keys.global(event => event.key?.toLowerCase() === 's' && Keys.mod(event), event => {
            event.preventDefault();
            event.stopPropagation();
            this.execute('save');
        });

        Keys.global(event => event.key === 'Escape', () => {
            this.execute('clear');
        });
    }

    createLink(action, params) {
        let link = `${this.data.baseUrl}/${action}`;
        if (params) {
            link += '?' + new URLSearchParams(params);
        }
        return link;
    }

    showTheme() {
        const theme = this.settings.get('theme');
        // The surrounding chrome only has a light and a dark variant; editor themes
        // are independent of it, so adding one costs no stylesheet work.
        document.body.dataset.theme = theme;
        document.body.dataset.chrome = chromeFor(theme);
    }

    savingOn() {
        fadeIn($('.navbar .saving'), 100);
    }

    savingOff() {
        fadeOut($('.navbar .saving'), 100);
    }

    addFileStore(fileStore) {
        this.fileStores[fileStore.storeName] = fileStore;
    }

    getFileStoreByName(storeName) {
        return this.fileStores[storeName];
    }

    getAllFileStores() {
        return Object.values(this.fileStores);
    }

    removeFileStore(fileStore) {
        delete this.fileStores[fileStore.storeName];
    }
}

export const App = new ConsoleApp();
