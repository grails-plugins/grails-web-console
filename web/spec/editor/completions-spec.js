import { CompletionContext } from '@codemirror/autocomplete';
import { syntaxTree } from '@codemirror/language';
import { EditorState } from '@codemirror/state';
import { groovy } from 'codemirror-lang-groovy';

import { App } from '../../app/app.js';
import { implicitVarCompletions } from '../../app/editor/completions.js';

describe('implicitVarCompletions', () => {

    beforeEach(() => {
        App.data = $.extend({}, App.data, {implicitVars: {ctx: 'the Spring application context', config: 'the Grails configuration'}});
    });

    // Completion results for the document `doc`, with the cursor where `|` is.
    const complete = (doc, explicit = false) => {
        const pos = doc.indexOf('|');
        const state = EditorState.create({
            doc: doc.replace('|', ''),
            extensions: [groovy()],
        });
        syntaxTree(state); // parse before asking
        return implicitVarCompletions(new CompletionContext(state, pos, explicit));
    };

    const labels = result => result.options.map(option => option.label);

    it('offers the implicit variables at the start of a statement', () => {
        const result = complete('ct|');
        expect(result.from).toBe(0);
        expect(labels(result)).toEqual(['ctx', 'config']);
    });

    it('offers them as a command argument and inside an interpolation', () => {
        expect(complete('println co|')).not.toBeNull();
        expect(complete('"bean: ${ct|}"')).not.toBeNull();
    });

    it('offers them on request with nothing typed', () => {
        expect(complete('|', true)).not.toBeNull();
        expect(complete('|', false)).toBeNull();
    });

    it('stays quiet in strings, comments, declarations and member names', () => {
        expect(complete('"ct|"')).toBeNull();
        expect(complete('// ct|')).toBeNull();
        expect(complete('def ct|')).toBeNull();
        expect(complete('foo.ct|')).toBeNull();
    });

    it('closes once a name is complete', () => {
        expect(complete('ctx|')).toBeNull();
    });
});
