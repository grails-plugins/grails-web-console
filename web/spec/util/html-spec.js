import { escape, html, raw } from '../../app/util/html.js';

describe('html', () => {

    it('escapes interpolated values', () => {
        expect(String(html`<p>${'<b class="x">&\'`='}</p>`))
            .toBe('<p>&lt;b class&#x3D;&quot;x&quot;&gt;&amp;&#x27;&#x60;&#x3D;</p>');
    });

    it('leaves the template itself alone', () => {
        expect(String(html`<a href="#" class="up">../</a>`)).toBe('<a href="#" class="up">../</a>');
    });

    it('does not escape nested templates twice', () => {
        const inner = html`<i>${'<x>'}</i>`;
        expect(String(html`<p>${inner}</p>`)).toBe('<p><i>&lt;x&gt;</i></p>');
    });

    it('renders arrays item by item', () => {
        expect(String(html`<ul>${['a', '<b>'].map(item => html`<li>${item}</li>`)}</ul>`))
            .toBe('<ul><li>a</li><li>&lt;b&gt;</li></ul>');
    });

    it('renders null, undefined and false as nothing, and other values as text', () => {
        expect(String(html`${null}|${undefined}|${false}|${0}|${true}|${12}`)).toBe('|||0|true|12');
    });

    it('passes raw() markup through', () => {
        expect(String(html`<p>${raw('<br>')}</p>`)).toBe('<p><br></p>');
    });

    it('escapes plain values with escape()', () => {
        expect(escape('<a>')).toBe('&lt;a&gt;');
    });
});
