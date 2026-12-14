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
import { Keys } from './util/keys.js';
import { snakeToCamel } from './util/util.js';

// Views name a template function, which returns markup from html``
Marionette.Renderer.render = (template, data) => String(template(data));

$.ajaxSetup({
    beforeSend(xhr, settings) {
        if (!this.crossDomain && App.data) {
            // Send Spring Security CSRF token if available
            if (App.data.springSecurityCsrfToken && App.data.springSecurityCsrfHeader) {
                xhr.setRequestHeader(App.data.springSecurityCsrfHeader, App.data.springSecurityCsrfToken);
            // Also send console's own CSRF token if enabled
            } else if (App.data.csrfToken) {
                xhr.setRequestHeader('X-CSRFToken', App.data.csrfToken);
            }
        }
    },
});

const Application = Marionette.Application.extend({

    fileStores: {},

    // Marionette 3.x: onBeforeStart receives (app, options)
    onBeforeStart(app, options = {}) {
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

        // Marionette 3.x: Create regions directly
        this.headerRegion = new Marionette.Region({el: '#header'});
        this.mainRegion = new Marionette.Region({el: '#main-content'});
        this.healthRegion = new Marionette.Region({el: '#health-region'});

        this.settings = getSettings();
        this.editorController = new EditorController();
        this.filesController = new FilesController();
        this.resultController = new ResultController();
        this.router = new Router();

        this.contentView = new ContentView({
            editorView: this.editorController.editorView,
            resultsView: this.resultController.resultsView,
            scriptsView: this.filesController.scriptsView,
        });

        this.mainRegion.show(this.contentView);
        this.contentView.refresh();

        this.helpView = new HelpView();
        this.helpView.on('toggle:help', () => this.handleHelp());
        this.healthRegion.show(this.helpView);

        this.on('file:deleted', this.onFileDeleted);
    },

    // Marionette 3.x: Replace commands.setHandler with direct execute method
    execute(command, ...args) {
        switch (command) {
            case 'save': return this.handleSave();
            case 'saveAs': return this.handleSaveAs();
            case 'new': return this.handleNew();
            case 'execute': return this.handleExecute();
            case 'clear': return this.handleClear();
            case 'help': return this.handleHelp();
            case 'openFile': return this.handleOpenFile(...args);
            case 'showFile': return this.handleShowFile(...args);
            case 'toggleScripts': return this.handleToggleScripts();
            case 'toggleResults': return this.handleToggleResults();
        }
    },

    handleExecute() {
        const input = this.editorController.getValue();
        this.resultController.execute(input);
    },

    handleClear() {
        this.resultController.clear();
    },

    handleNew() {
        if (this._okToCloseCurrentFile()) {
            this.router.showNew();
            this.editorController.newFile();
        }
    },

    _okToCloseCurrentFile() {
        return !App.settings.get('editor.warnBeforeExit') || !this.editorController.isDirty() || confirm('Are you sure? You have unsaved changes.');
    },

    handleSave() {
        this.editorController.save();
    },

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

        this.filesController.promptForNewFile(store, path).done(file => {
            if (file) {
                file.set('text', text);

                this.savingOn();
                file.save().then(() => {
                    this.savingOff();
                    this.editorController.showFile(file);
                    this.router.showFile(file);
                    this.trigger('file:created', file);
                });
            }
        });
    },

    getActiveFile() {
        return this.editorController.file;
    },

    getActiveCollection() {
        return this.filesController.collection;
    },

    handleHelp() {
        this.healthRegion.$el.toggleClass('d-none');
    },

    handleOpenFile(store, name) {
        const dfd = getFile(store, name);
        dfd.done(file => {
            if (file.isDirectory()) {
                this.filesController.fetchScripts(file.store, file.getAbsolutePath());
                this.editorController.newFile();
            } else {
                this.filesController.fetchScripts(file.store, file.getParent());
                this.editorController.showFile(file);
            }
        });
        dfd.fail(error => {
            alert(error);
            this.editorController.newFile();
        });
    },

    handleShowFile(file) {
        if (this._okToCloseCurrentFile()) {
            file.fetch().done(() => {
                this.editorController.showFile(file);
                this.router.showFile(file);
            });
        }
    },

    handleToggleScripts() {
        this.settings.toggle('layout.west.isClosed');
        this.settings.save();
    },

    handleToggleResults() {
        this.contentView.toggleResults();
    },

    onFileDeleted(file) {
        if (this.getActiveFile().id === file.id) {
            this.router.showNew();
            this.editorController.newFile();
        }
    },

    onStart(data) {
        this.headerRegion.show(new HeaderView());

        this._initKeybindings();

        this.showTheme();
        this.settings.on('change:theme', this.showTheme, this);

        if (globalThis.Backbone?.history) {
            Backbone.history.start({pushState: false});
        }
        $('body').css('visibility', 'visible');
    },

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
    },

    createLink(action, params) {
        let link = `${this.data.baseUrl}/${action}`;
        if (params) {
            link += '?' + $.param(params, true);
        }
        return link;
    },

    showTheme() {
        const theme = this.settings.get('theme');
        // The surrounding chrome only has a light and a dark variant; editor themes
        // are independent of it, so adding one costs no stylesheet work.
        $('body').attr('data-theme', theme);
        $('body').attr('data-chrome', chromeFor(theme));
    },

    savingOn() {
        $('.navbar .saving').fadeIn(100);
    },

    savingOff() {
        $('.navbar .saving').fadeOut(100);
    },

    addFileStore(fileStore) {
        this.fileStores[fileStore.storeName] = fileStore;
    },

    getFileStoreByName(storeName) {
        return this.fileStores[storeName];
    },

    getAllFileStores() {
        return _.values(this.fileStores);
    },

    removeFileStore(fileStore) {
        delete this.fileStores[fileStore.storeName];
    },
});

export const App = new Application();
