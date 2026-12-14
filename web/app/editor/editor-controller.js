import { App } from '../app.js';
import { File } from '../entities/file-model.js';
import { EditorView } from './editor-view.js';

export class Controller {

    constructor() {
        // Browsers show their own wording; the message only marks the page as
        // having something to lose
        window.addEventListener('beforeunload', event => {
            if (this.isDirty() && App.settings.get('editor.warnBeforeExit')) {
                event.preventDefault();
                event.returnValue = 'You have unsaved changes.';
            }
        });

        this.editorView = new EditorView();
    }

    newFile() {
        const file = new File();
        this.showFile(file);
    }

    showFile(file) {
        App.trigger('file:show', file);
        this.file = file;
        this.editorView.refresh();
        this.editorView.setValue(file.get('text'));
    }

    save() {
        const text = this.editorView.getValue();
        this.file.set('text', text);
        if (this.file.isNew()) {
            App.execute('saveAs');
        } else {
            App.savingOn();
            this.file.save().then(() => App.savingOff(), error => App.saveFailed(error));
        }
    }

    isDirty() {
        return this.file && this.normalizeText(this.file.get('text')) !== this.normalizeText(this.editorView.getValue());
    }

    normalizeText(text) { // for Windows
        return text.replace(/(\r\n|\r)/gm, '\n');
    }

    getValue() {
        return this.editorView.getValue();
    }
}
