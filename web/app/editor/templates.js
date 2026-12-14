import { html } from '../util/html.js';

export const editor = () => html`<div class="btn-toolbar">
    <button class="execute btn btn-sm btn-outline-secondary" title="Execute (Ctrl + Enter)"><i class="bi bi-play-fill bi-lg"></i></button>
    <button class="btn btn-sm btn-outline-secondary open" title="Open"><i class="bi bi-folder-fill bi-lg"></i></button>
    <button class="btn btn-sm btn-outline-secondary new" title="New"><i class="bi bi-file-earmark-fill bi-lg"></i></button>
    <div class="btn-group">
        <button class="save btn btn-sm btn-outline-secondary" title="Save"><i class="bi bi-floppy bi-lg"></i></button>
        <button type="button" class="btn btn-sm btn-outline-secondary dropdown-toggle dropdown-toggle-split" data-bs-toggle="dropdown" aria-expanded="false">
            <span class="visually-hidden">Toggle Dropdown</span>
        </button>
        <ul class="dropdown-menu">
            <li><a href="#" class="dropdown-item save-as">Save as...</a></li>
        </ul>
    </div>
</div>
<div id="code-wrapper">
    <textarea name="code" rows="25" cols="100"></textarea>
</div>`;
