import { html } from '../../app/util/html.js';
import { Modal } from '../../app/util/modal.js';
import { View } from '../../app/util/view.js';

const dialog = () => html`<div class="modal-content">
    <div class="modal-header"><button type="button" class="btn-close"></button></div>
    <div class="modal-body"></div>
    <div class="modal-footer"><button type="button" class="cancel"></button></div>
</div>`;

describe('Modal', () => {
    let view, el;

    beforeEach(() => {
        view = new View({template: dialog, className: 'modal-dialog'});
        el = Modal.showInModal(view, {draggable: true, resizable: true});
    });

    afterEach(() => {
        view.destroy();
        el.remove();
    });

    it('puts the view in a modal on the page', () => {
        expect(document.body.contains(el)).toBe(true);
        expect(el).toHaveClass('modal');
        expect(el.firstElementChild).toBe(view.el);
    });

    it('adds a resize grip and makes the header the drag handle', () => {
        expect(el.querySelector('.modal-content > .modal-resize-grip')).not.toBeNull();
        expect(el.querySelector('.modal-header').style.cursor).toBe('move');
    });

    it('closes when the view is destroyed, removing itself once hidden', () => {
        const dispose = spyOn(bootstrap.Modal.prototype, 'dispose').and.callThrough();
        view.destroy();
        expect(document.body.contains(el)).toBe(false);
        expect(dispose).toHaveBeenCalled();
    });

    it('closes from the close and cancel buttons', () => {
        el.querySelector('.cancel').click();
        expect(view.destroyed).toBe(true);
        expect(document.body.contains(el)).toBe(false);
    });
});
