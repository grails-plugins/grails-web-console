import { Keys } from '../../app/util/keys.js';

describe('Keys', () => {

    const keydown = (target, init) => {
        const event = new KeyboardEvent('keydown', {bubbles: true, ...init});
        target.dispatchEvent(event);
        return event;
    };

    it('runs a global shortcut from anywhere but a text field or the editor', () => {
        const handler = jasmine.createSpy('handler');
        Keys.global(event => event.key === 'F9', handler);

        const input = document.createElement('input');
        input.type = 'text';
        const textarea = document.createElement('textarea');
        const editor = document.createElement('div');
        editor.className = 'cm-editor';
        const inEditor = document.createElement('div');
        editor.append(inEditor);
        document.body.append(input, textarea, editor);

        keydown(document.body, {key: 'F9'});
        keydown(input, {key: 'F9'});
        keydown(textarea, {key: 'F9'});
        keydown(inEditor, {key: 'F9'});
        keydown(document.body, {key: 'F8'});

        expect(handler).toHaveBeenCalledTimes(1);
        input.remove();
        textarea.remove();
        editor.remove();
    });

    it('treats either Ctrl or Cmd as the command modifier', () => {
        expect(Keys.mod({ctrlKey: true})).toBe(true);
        expect(Keys.mod({metaKey: true})).toBe(true);
        expect(Keys.mod({shiftKey: true})).toBeFalsy();
    });
});
