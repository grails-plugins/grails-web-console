import { html } from '../util/html.js';

// An exception and its stack trace, as a collapsible tree
export const tree = node => html`<div class="tree-item">
    ${node.value
        ? html`<div class="toggle"><div class="gutter"></div><span class="wrappable">${node.name}: ${node.value}</span></div>`
        : html`<div class="toggle"><div class="gutter">${node.children
            ? html`<span><i class="bi bi-caret-right-fill"></i><i class="bi bi-caret-down-fill"></i></span>`
            : ''}</div><span class="wrappable">${node.name}</span></div>`}
    ${node.children ? html`<ul>
            ${node.children.map(child => html`<li>
                    ${tree(child)}
                </li>`)}
        </ul>` : ''}
</div>`;

export const result = d => {
    if (d.loading) {
        return html`<div class="loading"><i class="bi bi-arrow-clockwise bi-spin"></i></div>`;
    }
    return html`${d.input ? html`<div class="input">
          ${(d.inputLines ?? []).map(line => html`<div>
                <div class="gutter">${d.inputGutter}</div><div class="text">${line}</div>
              </div>`)}
      </div>` : ''}
    ${d.output ? html`<div class="output"><div class="text">${d.output}</div></div>` : ''}
    <div class="result">
        ${d.exception
            ? html`<div><div class="gutter">≫</div><div class="result-text">${tree(d.resultTree)}</div></div>`
            : html`<div class="single-line-result"><div class="gutter">≫</div><div class="result-text text">${d.result}</div></div>`}
        ${d.totalTime ? html`<span class="float-end">[${d.totalTime} ms]</span>` : ''}
    </div>`;
};

// The welcome text is preformatted, so its lines are laid out exactly.
export const results = d => html`<div class="btn-toolbar">
    <button class="clear btn btn-sm btn-outline-secondary" title="Clear (Esc)"><i class="bi bi-eraser bi-lg"></i></button>
    <button class="btn btn-sm btn-outline-secondary close-it ms-auto" title="Close"><i class="bi bi-x-lg"></i></button>
</div>

<div class="script-result-section">
    <div class="floatable">
        <div class="inner">
            <div class="script-result welcome">
                <div class="result wrappable"><div>Welcome to the Grails Web Console!

- Execute Groovy code from the editor or inline.
- Save/load scripts via the editor toolbar and storage pane.
- Send output to the browser console for better formatting.
- More options available in the settings dropdown.

Implicit variables:
${d.implicitVars.map(line => html`${line}\n`)}
Keyboard shortcuts:
${d.shortcuts.map(line => html`${line}\n`)}</div></div>
            </div>
        </div>
        <form class="prompt-form">
            <div class="prompt-inner">
                <div class="gutter">&gt;</div>
                <div class="text"><textarea class="prompt form-control" type="text"></textarea></div>
            </div>
        </form>
    </div>
</div>`;
