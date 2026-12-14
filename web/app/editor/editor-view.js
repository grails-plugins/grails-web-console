import { App } from '../app.js';
import { implicitVarCompletions } from './completions.js';
import { themeFor } from './themes.js';

export const EditorView = Marionette.View.extend({

    template: 'editor/editor',

    events: {
        'click button.open': 'onOpenClick',
        'click button.execute': 'onExecuteClick',
        'click button.new': 'onNewClick',
        'click button.save': 'onSaveClick',
        'click a.save-as': 'onSaveAsClick',
    },

    initialize() {
        this.listenTo(App.settings, 'change:theme', this.setTheme);
    },

    attributes: {
        id: 'editor',
    },

    onRender() {
        this.initEditor();
    },

    initEditor() {
        // CodeMirror 6 is loaded as an ES module by the import map in index.gsp,
        // which hangs its exports on window.CM6 before jQuery ready fires.
        const cm = window.CM6;
        this.themeCompartment = new cm.Compartment();
        const indent = ' '.repeat(App.data.indentUnit ?? 4);

        const run = command => () => {
            App.execute(command);
            return true;
        };

        const textarea = this.$('textarea[name=code]')[0];
        this.editor = new cm.EditorView({
            doc: '',
            parent: textarea.parentNode,
            extensions: [
                cm.lineNumbers(),
                cm.highlightActiveLine(),
                cm.highlightActiveLineGutter(),
                cm.history(),
                cm.bracketMatching(),
                cm.foldGutter(),
                cm.syntaxHighlighting(cm.defaultHighlightStyle, {fallback: true}),
                cm.groovy(),
                cm.indentOnInput(),
                cm.autocompletion({override: [implicitVarCompletions]}),
                cm.indentUnit.of(App.data.indentWithTabs ? '\t' : indent),
                cm.keymap.of([
                    {key: 'Mod-Enter', run: run('execute')},
                    {key: 'Mod-s', run: run('save'), preventDefault: true},
                    {key: 'Escape', run: run('clear')},
                    cm.indentWithTab,
                ].concat(cm.defaultKeymap, cm.historyKeymap, cm.foldKeymap)),
                this.themeCompartment.of(this.themeExtension()),
            ],
        });
        textarea.remove();
        this.editor.focus();
    },

    themeExtension() {
        return themeFor(App.settings.get('theme')).extension();
    },

    setTheme() {
        this.editor.dispatch({effects: this.themeCompartment.reconfigure(this.themeExtension())});
    },

    getValue() {
        return this.editor.state.doc.toString();
    },

    refresh() {
        this.editor.requestMeasure();
    },

    setValue(text) {
        this.editor.dispatch({
            changes: {from: 0, to: this.editor.state.doc.length, insert: text},
        });
        this.editor.focus();
    },

    onOpenClick(event) {
        event.preventDefault();
        App.execute('toggleScripts');
    },

    onNewClick(event) {
        event.preventDefault();
        App.execute('new');
    },

    onSaveClick(event) {
        event.preventDefault();
        App.execute('save');
    },

    onSaveAsClick(event) {
        event.preventDefault();
        App.execute('saveAs');
    },

    onExecuteClick(event) {
        event.preventDefault();
        App.execute('execute');
    },

    onShow() {
        this.editor.focus();
    },
});
