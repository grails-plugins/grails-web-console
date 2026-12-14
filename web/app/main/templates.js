import { html } from '../util/html.js';

export const content = () => html`<div class="outer-west"></div>
<div class="outer-center full-height">
  <div class="center"><div id="editor"></div></div>
  <div class="east results"></div>
  <div class="south"></div>
</div>`;

export const header = () => html`<span class="navbar-brand mb-0">Grails Web Console</span>
<p class="navbar-text title mb-0"><span class="d-none"></span><i class="saving bi bi-arrow-clockwise bi-spin" style="display: none"></i></p>
<div class="settings-toolbar ms-auto">
    <div class="btn-group settings-btn-group">
        <button class="clear btn btn-sm btn-outline-secondary dropdown-toggle" title="(Esc)" type="button" data-bs-toggle="dropdown" aria-expanded="false">
            <i class="bi bi-gear"></i>
        </button>
    </div>
</div>`;

const table = entries => html`<table class="table">
    ${Object.entries(entries ?? {}).map(([key, value]) => html`<tr>
            <td><code>${key}</code></td>
            <td>${value}</td>
        </tr>`)}
</table>`;

export const help = d => html`<h2>Help <a class="close-it float-end" title="Close" href="#"><i class="bi bi-x-lg"></i></a></h2>

<h3>Executing code</h3>
<p>
    Type any Groovy commands in the console text area, then click on the execute button.
    The console plugin relies on Groovy Shell. Lookup Groovy Shell documentation for more information.
    The Groovy Shell uses the Grails classloader, so you can access any class or artifact
    (e.g. domain classes, services, etc.) just like in your application code.
</p>

<h3>Saving/loading scripts</h3>
<p>Save/load scripts via the editor toolbar and storage pane. There are two storage options available:</p>
<ul>
    <li>Local Storage uses HTML5 Web Storage. The files are serialized and stored in the browser as a map under the key gconsole.files.</li>
    <li>Remote Storage uses the filesystem of the server on which the application is running.</li>
</ul>

<h3>Writing to the browser console</h3>
<p>
    Calls made to the implicit \`console\` variable will be executed on the browser's console.
    The arguments are serialized as JSON and the calls are queued to run after the script completes.
</p>
<h4>Example:</h4>
<pre>
console.debug 'display a table of users'
console.table User.list()
</pre>
<p>See <a href="https://developer.mozilla.org/en-US/docs/Web/API/console">here</a> for a list of available browser console commands.</p>

<h3>Implicit variables</h3>
${table(d.implicitVars)}
<h3>Shortcuts</h3>
${table(d.shortcuts)}
`;

const setting = (cls, label, theme) => html`<li><a href="#" class="dropdown-item setting ${cls}"${
    theme ? html` data-theme="${theme}"` : ''}><i class="bi bi-check-lg"></i> ${label}</a></li>`;

export const settings = () => html`<li><h6 class="dropdown-header">Window</h6></li>
${setting('show-files', 'Files')}
${setting('show-results', 'Results')}
<li><hr class="dropdown-divider"></li>
<li><h6 class="dropdown-header">Layout</h6></li>
${setting('orientation-horizontal', 'Horizontal')}
${setting('orientation-vertical', 'Vertical')}
<li><hr class="dropdown-divider"></li>
<li><h6 class="dropdown-header">Results Pane</h6></li>
${setting('results-wrap', 'Wrap text')}
${setting('show-input', 'Show input')}
<li><hr class="dropdown-divider"></li>
<li><h6 class="dropdown-header">Theme</h6></li>
${setting('theme', 'Light', 'default')}
${setting('theme', 'Dark', 'one-dark')}
${setting('theme', 'Solarized Light', 'solarized-light')}
${setting('theme', 'Solarized Dark', 'solarized-dark')}
${setting('theme', 'Dracula', 'dracula')}
<li><hr class="dropdown-divider"></li>
<li><h6 class="dropdown-header">Editor</h6></li>
${setting('auto-import-domains', 'Auto import domain classes')}
${setting('warn-before-exit', 'Show unsaved changes warning')}
<li><hr class="dropdown-divider"></li>
<li><a href="#" class="dropdown-item help"><i class="bi bi-question-circle"></i> Help</a></li>`;
