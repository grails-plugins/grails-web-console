import { View } from '../util/view.js';
import { result } from './templates.js';

export class ResultView extends View {

    constructor(options) {
        super({
            ...options,
            template: result,
            className: 'script-result',
            events: {
                'click .result .toggle': 'onToggleClick',
            },
        });
        this.listenTo(this.model, 'change', this.render);
    }

    onRender() {
        if (!this.model.get('loading')) {
            if (!this.model.isSuccess()) {
                this.$el.addClass('stacktrace');
            }
            this.trigger('complete', this);
        }
    }

    onToggleClick(event) {
        event.preventDefault();
        const $el = $(event.currentTarget);
        $el.closest('.tree-item').toggleClass('open');
    }

    serializeData() {
        const json = this.model.toJSON();
        json.result = this.model.get('error') || this.model.get('result');
        json.inputGutter = '<';
        json.inputLines = this.model.get('input').match(/[^\r\n]+/g);

        const exception = this.model.get('exception');
        if (exception) {
            json.resultTree = {name: exception.message, children: this.convertTreeNode(exception.stackTrace)};
        }

        return json;
    }

    convertTreeNode(node) {
        // TODO fix for nested nodes
        if (Array.isArray(node)) {
            return node.map(it => this.convertTreeNode(it));
        } else if (node !== null && typeof node === 'object') {
            return Object.entries(node).map(([k, v]) => ({name: k, value: v}));
        } else {
            return {name: node};
        }
    }
}
