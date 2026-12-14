// A two-pane splitter built on flexbox and pointer events, replacing the parts
// of jquery.layout the console used. jquery.layout was abandoned in 2013 and
// needed jQuery UI's draggable, which was the only reason 250K of jQuery UI
// shipped at all.
//
// One flexible pane and one sized pane, with a draggable bar between them. The
// sized pane can be hidden, which takes the bar with it. Sizes are reported back
// through onResizeEnd so the caller can persist them.
//
//   new Splitter($container, {
//     direction: 'horizontal',  // bar moves left/right; 'vertical' moves up/down
//     fixed: $sidePane,         // the pane with an explicit size
//     flexible: $mainPane,      // takes the remaining space
//     before: true,             // fixed pane comes first in the DOM
//     size: 250,
//     onResize() {},            // during the drag, once per frame
//     onResizeEnd(size) {},
//   })

const MIN_PANE = 40;
const KEY_STEP = 12;
const KEY_STEP_LARGE = 60;
const PERSIST_DELAY = 250;

export class Splitter {

    constructor($container, options = {}) {
        this.$container = $container;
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
        this.$container.addClass('splitter-container');
        this.fixed.addClass('splitter-pane splitter-pane-fixed');
        this.flexible.addClass('splitter-pane splitter-pane-flexible');

        // title restores jquery.layout's tooltip; the ARIA bits make the bar
        // something a screen reader can name, which it never was before
        this.$bar = $('<div class="splitter-bar" title="Resize" role="separator"></div>');
        this.$bar.attr('aria-orientation', this.horizontal ? 'vertical' : 'horizontal');
        // tabindex makes the separator reachable; a focusable separator is the
        // one ARIA allows to carry value attributes, so the position can be
        // announced as it moves
        this.$bar.attr('tabindex', '0');
        this.$bar.attr('aria-label', 'Resize panes');
        if (this.before) {
            this.$bar.insertAfter(this.fixed);
        } else {
            this.$bar.insertBefore(this.fixed);
        }

        this.$bar.on('pointerdown', this.onPointerDown);
        this.$bar.on('keydown', this.onKeyDown);
        this.applySize();
    }

    // --- sizing ---------------------------------------------------------

    extent() {
        return this.horizontal ? this.$container.width() : this.$container.height();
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
        this.fixed.css('flex', `0 0 ${this.clamp(this.size)}px`);
        this.fixed.css(prop, '');    // flex-basis drives it; a stale width would fight it
        this.announce();
    }

    announce() {
        const total = this.extent();
        if (!(total > 0)) {
            return;
        }
        const bar = this.horizontal ? this.$bar.outerWidth() : this.$bar.outerHeight();
        this.$bar.attr('aria-valuenow', Math.round(this.size));
        this.$bar.attr('aria-valuemin', MIN_PANE);
        this.$bar.attr('aria-valuemax', Math.max(MIN_PANE, total - MIN_PANE - bar));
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
        const bar = this.horizontal ? this.$bar.outerWidth() : this.$bar.outerHeight();
        const max = Math.max(MIN_PANE, total - MIN_PANE - bar);
        return Math.min(Math.max(size, MIN_PANE), max);
    }

    // --- visibility -----------------------------------------------------

    show() {
        this.$container.toggleClass('splitter-vertical', !this.horizontal);
        if (this.hidden) {
            this.hidden = false;
            this.fixed.show();
            this.$bar.show();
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
        this.fixed.hide();
        this.$bar.hide();
    }

    isHidden() {
        return this.hidden;
    }

    // --- dragging -------------------------------------------------------

    onPointerDown = event => {
        event.preventDefault();
        const original = event.originalEvent;
        this.$bar.addClass('dragging');
        // Capture keeps events coming to the bar when the pointer runs over the
        // editor, but it is an optimisation — a browser that refuses it should
        // still get a working drag.
        try { this.$bar[0].setPointerCapture(original.pointerId); } catch (e) { /* drag still works */ }
        this.dragStart = this.horizontal ? original.clientX : original.clientY;
        this.size ??= this.resolveSize();
        this.dragStartSize = this.size ?? Math.round(this.extent() / 2);
        this.$bar.on('pointermove', this.onPointerMove);
        this.$bar.on('pointerup pointercancel', this.onPointerUp);
    };

    onPointerMove = event => {
        const original = event.originalEvent;
        const position = this.horizontal ? original.clientX : original.clientY;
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
        this.$bar.removeClass('dragging');
        try { this.$bar[0].releasePointerCapture(event.originalEvent.pointerId); } catch (e) { /* already released */ }
        this.$bar.off('pointermove', this.onPointerMove);
        this.$bar.off('pointerup pointercancel', this.onPointerUp);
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
        this.$bar.off();
        this.$bar.remove();
    }
}
