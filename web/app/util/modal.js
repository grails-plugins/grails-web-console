import { createElement } from './dom.js';

export const Modal = {

    /*
    options.draggable
    options.resizable
    */
    showInModal(view, options = {}) {
        const el = createElement('<div class="modal" tabindex="-1" data-bs-backdrop="false"></div>');
        el.append(view.render().el);
        document.body.append(el);
        const modal = new bootstrap.Modal(el, {
            backdrop: false,
            keyboard: false,
        });

        const header = el.querySelector('.modal-header');
        const content = el.querySelector('.modal-content');

        // Bootstrap has no draggable or resizable modal, and these were the only
        // jQuery UI widgets the console used. Pointer capture makes both small
        // enough to do directly.
        if (options.draggable) {
            Modal.makeDraggable(content, header);
            header.style.cursor = 'move';
        }

        if (options.resizable) {
            Modal.makeResizable(content);
        }

        const dismiss = event => {
            event.preventDefault();
            view.destroy();
        };
        el.querySelector('.modal-header .btn-close')?.addEventListener('click', dismiss);
        el.querySelector('.modal-footer .cancel')?.addEventListener('click', dismiss);

        view.on('destroy', () => modal.hide());

        el.addEventListener('hidden.bs.modal', () => {
            modal.dispose();
            el.remove();
        });

        modal.show();

        return el;
    },

    // Drags target by its handle, switching the dialog to explicit positioning on
    // first move so Bootstrap's centring does not fight the offsets.
    makeDraggable(target, handle) {
        handle.addEventListener('pointerdown', event => {
            if (event.target.closest('button, a, input')) {
                return;
            }
            event.preventDefault();
            const rect = target.getBoundingClientRect();
            const startX = event.clientX;
            const startY = event.clientY;
            Object.assign(target.style, {position: 'fixed', margin: '0', left: `${rect.left}px`,
                top: `${rect.top}px`, width: `${rect.width}px`});
            handle.setPointerCapture(event.pointerId);

            const onMove = move => {
                target.style.left = `${rect.left + (move.clientX - startX)}px`;
                target.style.top = `${rect.top + (move.clientY - startY)}px`;
            };

            const onUp = up => {
                try { handle.releasePointerCapture(up.pointerId); } catch (e) { /* already released */ }
                handle.removeEventListener('pointermove', onMove);
                handle.removeEventListener('pointerup', onUp);
                handle.removeEventListener('pointercancel', onUp);
            };

            handle.addEventListener('pointermove', onMove);
            handle.addEventListener('pointerup', onUp);
            handle.addEventListener('pointercancel', onUp);
        });
    },

    // Adds a bottom-right grip that resizes target. Its contents lay
    // themselves out with flexbox, so nothing else has to be measured.
    makeResizable(target) {
        const grip = createElement('<div class="modal-resize-grip"></div>');
        target.append(grip);
        grip.addEventListener('pointerdown', event => {
            event.preventDefault();
            const rect = target.getBoundingClientRect();
            const startX = event.clientX;
            const startY = event.clientY;
            grip.setPointerCapture(event.pointerId);

            const onMove = move => {
                target.style.width = `${Math.max(200, rect.width + (move.clientX - startX))}px`;
                target.style.height = `${Math.max(150, rect.height + (move.clientY - startY))}px`;
            };

            const onUp = up => {
                try { grip.releasePointerCapture(up.pointerId); } catch (e) { /* already released */ }
                grip.removeEventListener('pointermove', onMove);
                grip.removeEventListener('pointerup', onUp);
                grip.removeEventListener('pointercancel', onUp);
            };

            grip.addEventListener('pointermove', onMove);
            grip.addEventListener('pointerup', onUp);
            grip.addEventListener('pointercancel', onUp);
        });
    },
};
