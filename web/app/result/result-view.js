export const ResultView = Marionette.View.extend({

    template: 'result/result',

    attributes: {
        class: 'script-result',
    },

    modelEvents: {
        change: 'render',
    },

    events: {
        'click .result .toggle': 'onToggleClick',
    },

    onRender() {
        if (!this.model.get('loading')) {
            if (!this.model.isSuccess()) {
                this.$el.addClass('stacktrace');
            }
            this.trigger('complete');
        }
    },

    onToggleClick(event) {
        event.preventDefault();
        const $el = $(event.currentTarget);
        $el.closest('.tree-item').toggleClass('open');
    },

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
    },

    convertTreeNode(node) {
        // TODO fix for nested nodes
        if (_.isArray(node)) {
            return node.map(it => this.convertTreeNode(it));
        } else if (_.isObject(node)) {
            return Object.entries(node).map(([k, v]) => ({name: k, value: v}));
        } else {
            return {name: node};
        }
    },
});

Handlebars.registerPartial('tree', JST['result/tree']);
