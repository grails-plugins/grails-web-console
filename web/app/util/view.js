import { Emitter } from './events.js';

// The base for every view: one element, rendered from a template function,
// with its DOM events declared up front and removed on destroy.
//
//   class ThingView extends View {
//       constructor(options) {
//           super({...options, template: thing, className: 'thing',
//               events: {'click .remove': 'onRemoveClick'}});
//       }
//   }
//
// `events` maps 'type selector' to a method name or function. Each is one
// listener on the view's element, so it keeps working across re-renders; the
// handler receives the event and the element the selector matched. render()
// fills the element from template(serializeData()) and calls onRender();
// destroy() calls onDestroy(), stops every listenTo subscription and removes
// the element.
export class View extends Emitter {

    constructor({tagName = 'div', className, attributes, template, events, model, collection} = {}) {
        super();
        this.template = template;
        this.model = model;
        this.collection = collection;
        this.el = document.createElement(tagName);
        if (className) {
            this.el.className = className;
        }
        for (const [name, value] of Object.entries(attributes ?? {})) {
            this.el.setAttribute(name, value);
        }
        this.domListeners = new AbortController();
        for (const [key, method] of Object.entries(events ?? {})) {
            const [, type, selector] = key.match(/^(\S+)\s*(.*)$/);
            const handler = typeof method === 'function' ? method : this[method];
            if (handler) {
                this.listen(this.el, type, event => {
                    const target = selector ? event.target.closest?.(selector) : this.el;
                    if (target && this.el.contains(target)) {
                        handler.call(this, event, target);
                    }
                });
            }
        }
    }

    // The first element below the view's that matches
    $(selector) {
        return this.el.querySelector(selector);
    }

    // Every element below the view's that matches
    $$(selector) {
        return [...this.el.querySelectorAll(selector)];
    }

    // Adds a DOM listener that destroy() removes
    listen(target, types, listener) {
        for (const type of types.split(/\s+/)) {
            target.addEventListener(type, listener, {signal: this.domListeners.signal});
        }
    }

    serializeData() {
        return {};
    }

    render() {
        if (this.template) {
            this.el.innerHTML = String(this.template(this.serializeData()));
        }
        this.onRender?.();
        this.trigger('render', this);
        return this;
    }

    destroy() {
        if (this.destroyed) {
            return this;
        }
        this.destroyed = true;
        this.onDestroy?.();
        this.trigger('destroy', this);
        this.stopListening();
        this.domListeners.abort();
        this.el.remove();
        this.off();
        return this;
    }
}
