import { EditorView as CodeMirror } from '@codemirror/view';

import { App } from '../../app/app.js';
import { EditorView } from '../../app/editor/editor-view.js';
import { Settings } from '../../app/entities/settings-model.js';

describe('EditorView', () => {
    let view;

    beforeEach(() => {
        App.settings = new Settings();

        view = new EditorView();
        document.body.append(view.render().el);
    });

    afterEach(() => {
        view.destroy();
    });

    it('should setValue and getValue', () => {
        view.setValue('test value');
        expect(view.getValue()).toBe('test value');
    });

    it('should syncEditorSettings', () => {
        const darkTheme = CodeMirror.darkTheme;
        expect(view.editor.state.facet(darkTheme)).toBe(false);
        App.settings.set('theme', 'one-dark');
        expect(view.editor.state.facet(darkTheme)).toBe(true);
        App.settings.set('theme', 'default');
        expect(view.editor.state.facet(darkTheme)).toBe(false);
    });

    it('should execute new on click', () => {
        spyOn(App, 'execute');
        view.$('button.new').click();
        expect(App.execute).toHaveBeenCalledWith('new');
    });

    it('should execute save on click', () => {
        spyOn(App, 'execute');
        view.$('button.save').click();
        expect(App.execute).toHaveBeenCalledWith('save');
    });

    it('should execute saveAs on click', () => {
        spyOn(App, 'execute');
        view.$('a.save-as').click();
        expect(App.execute).toHaveBeenCalledWith('saveAs');
    });

    it('should execute execute on click', () => {
        spyOn(App, 'execute');
        view.$('button.execute').click();
        expect(App.execute).toHaveBeenCalledWith('execute');
    });
});
