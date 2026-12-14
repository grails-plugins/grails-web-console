// A two-pane splitter built on flexbox and pointer events, replacing the parts
// of jquery.layout the console used. jquery.layout was abandoned in 2013 and
// needed jQuery UI's draggable, which was the only reason 250K of jQuery UI
// shipped at all.
//
// One flexible pane and one sized pane, with a draggable bar between them. The
// sized pane can be hidden, which takes the bar with it. Sizes are reported back
// through onResizeEnd so the caller can persist them.
//
//   new Splitter(container, {
//     direction: 'horizontal',  // bar moves left/right; 'vertical' moves up/down
//     fixed: sidePane,          // the pane with an explicit size
//     flexible: mainPane,       // takes the remaining space
//     before: true,             // fixed pane comes first in the DOM
//     size: 250,
//     onResize() {},            // during the drag, once per frame
//     onResizeEnd(size) {},
//   })

const MIN_PANE = 40;
const KEY_STEP = 12;
const KEY_STEP_LARGE = 60;
const PERSIST_DELAY = 250;

const createBar = () => {
    const bar = document.createElement('div');
    bar.className = 'splitter-bar';
    bar.title = 'Resize';
    bar.setAttribute('role', 'separator');
    return bar;
};

export class Splitter {

    constructor(container, options = {}) {
        this.container = container;
        this.options = options;
        ({direction: this.direction, fixed: this.fixed, flexible: this.flexible,
            onResize: this.onResize, onResizeEnd: this.onResizeEnd} = options);
        // jquery.layout accepted percentages, and the stored defaults still are
        // ('50%'), so a size is resolved against the container rather than
        // assumed to be pixels. Resolution is deferred until the container has
        // been laid out, since panes are constructed before the view is attached.
        this.rawSize = options.size;
        this.size = null;
        this.before = options.before ?? false;
        this.horizontal = this.direction !== 'vertical';
        this.hidden = false;

        // The direction is applied in show(), not here: the east and south
        // splitters share .outer-center as their container and only one of them
        // is ever visible, so whichever was constructed last would otherwise pin
        // the container to its own axis.
        this.container.classList.add('splitter-container');
        this.fixed.classList.add('splitter-pane', 'splitter-pane-fixed');
        this.flexible.classList.add('splitter-pane', 'splitter-pane-flexible');

        // title restores jquery.layout's tooltip; the ARIA bits make the bar
        // something a screen reader can name, which it never was before
        this.bar = createBar();
        this.bar.setAttribute('aria-orientation', this.horizontal ? 'vertical' : 'horizontal');
        // tabindex makes the separator reachable; a focusable separator is the
        // one ARIA allows to carry value attributes, so the position can be
        // announced as it moves
        this.bar.setAttribute('tabindex', '0');
        this.bar.setAttribute('aria-label', 'Resize panes');
        if (this.before) {
            this.fixed.after(this.bar);
        } else {
            this.fixed.before(this.bar);
        }

        this.bar.addEventListener('pointerdown', this.onPointerDown);
        this.bar.addEventListener('keydown', this.onKeyDown);
        this.applySize();
    }

    // --- sizing ---------------------------------------------------------

    // The container has no padding and hides its overflow, so its client size
    // is the space the panes and bar share
    extent() {
        return this.horizontal ? this.container.clientWidth : this.container.clientHeight;
    }

    barSize() {
        return this.horizontal ? this.bar.offsetWidth : this.bar.offsetHeight;
    }

    resolveSize() {
        const total = this.extent();
        if (!(total > 0)) {
            return null;
        }
        const half = Math.round(total / 2);
        if (this.rawSize == null) {
            return half;
        }
        if (typeof this.rawSize === 'string' && this.rawSize.indexOf('%') !== -1) {
            const percent = parseFloat(this.rawSize);
            return isNaN(percent) ? half : Math.round(total * percent / 100);
        }
        const parsed = parseFloat(this.rawSize);
        return isNaN(parsed) ? half : parsed;
    }

    applySize() {
        this.size ??= this.resolveSize();
        if (this.size == null) {
            // The container has no extent yet — panes are built in onRender,
            // before the view is attached — so try again once it has been laid
            // out. Bounded, so a permanently hidden container cannot spin.
            if ((this.retries ??= 0) < 10) {
                this.retries++;
                requestAnimationFrame(() => {
                    if (!this.hidden) {
                        this.applySize();
                    }
                });
            }
            return;
        }
        this.retries = 0;
        const prop = this.horizontal ? 'width' : 'height';
        this.fixed.style.flex = `0 0 ${this.clamp(this.size)}px`;
        this.fixed.style[prop] = '';    // flex-basis drives it; a stale width would fight it
        this.announce();
    }

    announce() {
        const total = this.extent();
        if (!(total > 0)) {
            return;
        }
        this.bar.setAttribute('aria-valuenow', Math.round(this.size));
        this.bar.setAttribute('aria-valuemin', MIN_PANE);
        this.bar.setAttribute('aria-valuemax', Math.max(MIN_PANE, total - MIN_PANE - this.barSize()));
    }

    setSize(size) {
        this.size = this.clamp(size);
        this.applySize();
    }

    clamp(size) {
        const total = this.extent();
        if (!(total > 0)) {
            return size;
        }
        const max = Math.max(MIN_PANE, total - MIN_PANE - this.barSize());
        return Math.min(Math.max(size, MIN_PANE), max);
    }

    // --- visibility -----------------------------------------------------

    show() {
        this.container.classList.toggle('splitter-vertical', !this.horizontal);
        if (this.hidden) {
            this.hidden = false;
            this.fixed.style.display = '';
            this.bar.style.display = '';
        }
        // Always re-apply: the first call happens in onRender, before the view is
        // attached, when the container has no extent and a percentage cannot be
        // resolved. Returning early here left the pane unsized on first paint.
        this.applySize();
    }

    hide() {
        if (this.hidden) {
            return;
        }
        this.hidden = true;
        this.fixed.style.display = 'none';
        this.bar.style.display = 'none';
    }

    isHidden() {
        return this.hidden;
    }

    // --- dragging -------------------------------------------------------

    onPointerDown = event => {
        event.preventDefault();
        this.bar.classList.add('dragging');
        // Capture keeps events coming to the bar when the pointer runs over the
        // editor, but it is an optimisation — a browser that refuses it should
        // still get a working drag.
        try { this.bar.setPointerCapture(event.pointerId); } catch (e) { /* drag still works */ }
        this.dragStart = this.horizontal ? event.clientX : event.clientY;
        this.size ??= this.resolveSize();
        this.dragStartSize = this.size ?? Math.round(this.extent() / 2);
        this.bar.addEventListener('pointermove', this.onPointerMove);
        this.bar.addEventListener('pointerup', this.onPointerUp);
        this.bar.addEventListener('pointercancel', this.onPointerUp);
    };

    onPointerMove = event => {
        const position = this.horizontal ? event.clientX : event.clientY;
        let delta = position - this.dragStart;
        if (!this.before) {
            delta = -delta;
        }
        this.setSize(this.dragStartSize + delta);
        if (!this.frame) {
            this.frame = requestAnimationFrame(() => {
                this.frame = null;
                this.onResize?.();
            });
        }
    };

    onPointerUp = event => {
        this.bar.classList.remove('dragging');
        try { this.bar.releasePointerCapture(event.pointerId); } catch (e) { /* already released */ }
        this.bar.removeEventListener('pointermove', this.onPointerMove);
        this.bar.removeEventListener('pointerup', this.onPointerUp);
        this.bar.removeEventListener('pointercancel', this.onPointerUp);
        if (this.frame) {
            cancelAnimationFrame(this.frame);
            this.frame = null;
        }
        this.onResize?.();
        this.onResizeEnd?.(this.size);
    };

    // --- keyboard -------------------------------------------------------

    // Arrow keys nudge the bar along its own axis, shift for a coarser step, and
    // Home/End jump to the extremes. Movement is expressed as right/down positive
    // and then mapped through `before` exactly as a drag is, so the pane grows in
    // the direction the bar visually travels.
    onKeyDown = event => {
        const movement = {
            ArrowLeft: this.horizontal ? -1 : 0,
            ArrowRight: this.horizontal ? 1 : 0,
            ArrowUp: this.horizontal ? 0 : -1,
            ArrowDown: this.horizontal ? 0 : 1,
            Home: 'min',
            End: 'max',
        }[event.key];
        if (movement == null || movement === 0) {
            return;
        }

        event.preventDefault();
        this.size ??= this.resolveSize();
        if (this.size == null) {
            return;
        }

        if (movement === 'min') {
            this.setSize(MIN_PANE);
        } else if (movement === 'max') {
            this.setSize(this.extent());
        } else {
            const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
            let delta = movement * step;
            if (!this.before) {
                delta = -delta;
            }
            this.setSize(this.size + delta);
        }

        this.onResize?.();
        // one write per burst of keypresses rather than one per key
        if (this.persistTimer) {
            clearTimeout(this.persistTimer);
        }
        this.persistTimer = setTimeout(() => {
            this.persistTimer = null;
            this.onResizeEnd?.(this.size);
        }, PERSIST_DELAY);
    };

    destroy() {
        if (this.persistTimer) {
            clearTimeout(this.persistTimer);
        }
        this.bar.removeEventListener('pointerdown', this.onPointerDown);
        this.bar.removeEventListener('keydown', this.onKeyDown);
        this.bar.remove();
    }
}
