// Templates are tagged template literals: html`<p>${value}</p>`. Every
// interpolated value is escaped unless it is already markup — the result of
// another html`` template, or a string the caller vouches for with raw().
// Arrays render each item in turn, and null, undefined and false render as
// nothing, so a template can write ${cond ? html`...` : ''} and ${items.map(...)}.

const ESCAPES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    '\'': '&#x27;',
    '`': '&#x60;',
    '=': '&#x3D;',
};

export const escape = value => String(value).replace(/[&<>"'`=]/g, c => ESCAPES[c]);

class Markup {
    constructor(html) {
        this.html = html;
    }

    toString() {
        return this.html;
    }
}

export const raw = html => new Markup(String(html));

const render = value => {
    if (value == null || value === false) {
        return '';
    }
    if (value instanceof Markup) {
        return value.html;
    }
    if (Array.isArray(value)) {
        return value.map(render).join('');
    }
    return escape(value);
};

export const html = (strings, ...values) =>
    new Markup(strings.reduce((out, string, i) => out + string + (i < values.length ? render(values[i]) : ''), ''));
