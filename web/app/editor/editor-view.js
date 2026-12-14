import { autocompletion } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, defaultHighlightStyle, foldGutter, foldKeymap, indentOnInput, indentUnit,
    syntaxHighlighting } from '@codemirror/language';
import { Compartment } from '@codemirror/state';
import { EditorView as CodeMirror, highlightActiveLine, highlightActiveLineGutter, keymap,
    lineNumbers } from '@codemirror/view';
import { groovy } from 'codemirror-lang-groovy';

import { App } from '../app.js';
import { View } from '../util/view.js';
import { implicitVarCompletions } from './completions.js';
import { editor } from './templates.js';
import { themeFor } from './themes.js';

export class EditorView extends View {

    constructor(options) {
        super({
            ...options,
            template: editor,
            attributes: {id: 'editor'},
            events: {
                'click button.open': 'onOpenClick',
                'click button.execute': 'onExecuteClick',
                'click button.new': 'onNewClick',
                'click button.save': 'onSaveClick',
                'click a.save-as': 'onSaveAsClick',
            },
        });
        this.listenTo(App.settings, 'change:theme', this.setTheme);
    }

    onRender() {
        this.initEditor();
    }

    initEditor() {
        this.themeCompartment = new Compartment();
        const indent = ' '.repeat(App.data.indentUnit ?? 4);

        const run = command => () => {
            App.execute(command);
            return true;
        };

        const textarea = this.$('textarea[name=code]')[0];
        this.editor = new CodeMirror({
            doc: '',
            parent: textarea.parentNode,
            extensions: [
                lineNumbers(),
                highlightActiveLine(),
                highlightActiveLineGutter(),
                history(),
                bracketMatching(),
                foldGutter(),
                syntaxHighlighting(defaultHighlightStyle, {fallback: true}),
                groovy(),
                indentOnInput(),
                autocompletion({override: [implicitVarCompletions]}),
                indentUnit.of(App.data.indentWithTabs ? '\t' : indent),
                keymap.of([
                    {key: 'Mod-Enter', run: run('execute')},
                    {key: 'Mod-s', run: run('save'), preventDefault: true},
                    {key: 'Escape', run: run('clear')},
                    indentWithTab,
                ].concat(defaultKeymap, historyKeymap, foldKeymap)),
                this.themeCompartment.of(this.themeExtension()),
            ],
        });
        textarea.remove();
        this.editor.focus();
    }

    themeExtension() {
        return themeFor(App.settings.get('theme')).extension();
    }

    setTheme() {
        this.editor.dispatch({effects: this.themeCompartment.reconfigure(this.themeExtension())});
    }

    getValue() {
        return this.editor.state.doc.toString();
    }

    refresh() {
        this.editor.requestMeasure();
    }

    setValue(text) {
        this.editor.dispatch({
            changes: {from: 0, to: this.editor.state.doc.length, insert: text},
        });
        this.editor.focus();
    }

    onOpenClick(event) {
        event.preventDefault();
        App.execute('toggleScripts');
    }

    onNewClick(event) {
        event.preventDefault();
        App.execute('new');
    }

    onSaveClick(event) {
        event.preventDefault();
        App.execute('save');
    }

    onSaveAsClick(event) {
        event.preventDefault();
        App.execute('saveAs');
    }

    onExecuteClick(event) {
        event.preventDefault();
        App.execute('execute');
    }
}
