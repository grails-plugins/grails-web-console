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
// `events` maps 'type selector' to a method name or function, delegated from
// the view's element so it keeps working across re-renders. render() fills the element from
// template(serializeData()) and calls onRender(); destroy() calls onDestroy(),
// stops every listenTo subscription and removes the element.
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
        this.$el = $(this.el);
        for (const [key, method] of Object.entries(events ?? {})) {
            const [, type, selector] = key.match(/^(\S+)\s*(.*)$/);
            const handler = typeof method === 'function' ? method : this[method];
            if (handler) {
                this.$el.on(type, selector || null, event => handler.call(this, event));
            }
        }
    }

    $(selector) {
        return this.$el.find(selector);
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
        this.$el.remove();  // also drops jQuery's handlers and data below it
        this.off();
        return this;
    }
}
