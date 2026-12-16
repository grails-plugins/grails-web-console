import { syntaxTree } from '@codemirror/language';

import { App } from '../app.js';

// Nodes inside which a name is not a variable reference: text in strings and
// comments, a name being declared, a member reached with a dot, and a label.
// Code inside a GString's ${...} is an Interpolation, so it is reached first
// when walking up from there and completes as usual.
const NOT_A_REFERENCE = ['StringLiteral', 'GString', 'SlashyString', 'DollarSlashyString',
    'LineComment', 'BlockComment', 'Definition', 'PropertyName', 'Label'];

const isReference = node => {
    while (node) {
        if (node.name === 'Interpolation') {
            return true;
        }
        if (NOT_A_REFERENCE.includes(node.name)) {
            return false;
        }
        node = node.parent;
    }
    return true;
};

// Completes the variables the console binds for every script (ctx,
// grailsApplication and the rest, sent by the server as App.data.implicitVars)
// where the syntax tree says an expression can stand.
export const implicitVarCompletions = context => {
    const word = context.matchBefore(/[\w$]+/);
    if (!word && !context.explicit) {
        return null;
    }
    const from = word?.from ?? context.pos;
    const node = syntaxTree(context.state).resolveInner(context.pos, -1);
    if (!isReference(node)) {
        return null;
    }
    // `obj.ct` names a member of obj, not a variable
    if (/(\.|::)\s*$/.test(context.state.sliceDoc(Math.max(0, from - 3), from))) {
        return null;
    }
    const vars = App.data?.implicitVars ?? {};
    // Close once the name is complete, so Enter goes on to insert a newline.
    if (word && Object.prototype.hasOwnProperty.call(vars, word.text)) {
        return null;
    }
    const options = Object.entries(vars).map(([name, description]) =>
        ({label: name, type: 'variable', detail: description}));
    return {from, options, validFor: /^[\w$]*$/};
};
