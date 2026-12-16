import { html } from '../util/html.js';

export const filesSection = () => html`<div class="modal-content">
    <div class="modal-header">
        <h4 class="modal-title">Save as</h4>
        <button type="button" class="btn-close" aria-label="Close"></button>
    </div>

    <div class="modal-body">
        <div class="files-header">
            <div class="section">
                <form class="file-info">
                    <input class="file-name form-control" type="text" placeholder="File name"/>
                </form>
            </div>
        </div>
        <div class="files-body">
            <div class="store">
            </div>
        </div>
    </div>

    <div class="modal-footer">
        <button type="button" class="cancel btn btn-outline-secondary">Cancel</button>
        <button type="button" class="save btn btn-primary">Save</button>
    </div>
</div>`;

const fileItem = (file, showDelete) => html`<div class="name"><i class="${file.type === 'dir' ? 'bi bi-folder' : 'bi bi-file-earmark'}"></i><a class="name" href="#">${file.name}</a></div>${
    showDelete && file.type === 'file' ? html`<a class="delete" href="#">×</a>` : ''}`;

const files = d => {
    if (d.loading) {
        return html`<div class="loading"><i class="bi bi-arrow-clockwise bi-spin"></i></div>`;
    }
    if (d.error) {
        return html`<div class="loading"><i class="bi bi-exclamation-triangle" title="Load failed."></i></div>`;
    }
    if (!d.files.length) {
        return html`<div class="message">No files</div>`;
    }
    return html`<ul class="files">
          ${d.files.map(file => html`<li data-file-id="${file.id}">
                ${fileItem(file, d.showDelete)}
              </li>`)}
        </ul>`;
};

export const scripts = d => html`<div class="btn-toolbar">
    <div class="btn-group">
        <button type="button" class="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
          ${d.currentStore}
        </button>
        <ul class="dropdown-menu store">
          ${d.fileStores.map(store => html`<li><a href="#" class="dropdown-item" data-store="${store.storeName}">${store.displayName}</a></li>`)}
        </ul>
    </div>
    ${d.showCollapse ? html`<button class="btn btn-sm btn-outline-secondary close-it ms-auto" title="Close"><i class="bi bi-x-lg"></i></button>` : ''}
</div>
<div class="folder ">
  ${d.hasParent ? html`<a href="#" class="up">../</a>` : ''}<span title="${d.path}">${d.currentDir}/</span>
</div>
<div class="files-wrapper">
  ${files(d)}
</div>`;
