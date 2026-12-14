import { App } from '../app.js';
import { Keys } from '../util/keys.js';
import { padRight } from '../util/util.js';
import { ResultView } from './result-view.js';
import { results } from './templates.js';

export const ResultCollectionView = Marionette.CompositeView.extend({

    template: results,

    attributes: {
        class: 'results-view',
    },

    childViewContainer: '.inner',

    events: {
        'click .clear': 'onClearClick',
        'click .close-it': 'onCloseClick',
        'submit .prompt-form': 'onPromptSubmit',
    },

    childView: function () {
        return ResultView;
    },

    onAddChild(childView) {
        // Delay scroll to allow the view to render
        _.defer(() => this.scrollToResultView(childView));
    },

    initialize() {
        this.listenTo(App.settings, 'change:results.wrapText', this.setWrap);
        this.listenTo(App.settings, 'change:results.showInput', this.setShowInput);
        this.listenTo(this, 'childview:complete', this.scrollToResultView);
    },

    scrollToResultView(resultView) {
        if (!(resultView && resultView.$el && resultView.$el.length)) {
            return;
        }
        const scroll = resultView.$el.position().top + resultView.$el.height() + this.$('.script-result-section').scrollTop();
        this.$('.script-result-section').animate({scrollTop: scroll});
    },

    setWrap() {
        this.$('.script-result-section').toggleClass('wrap', App.settings.get('results.wrapText'));
    },

    setShowInput() {
        this.$('.script-result-section').toggleClass('hide-input', !App.settings.get('results.showInput'));
    },

    onRender() {
        this.setWrap();
        this.setShowInput();

        // Bound directly to the field, so the guards in Keys do not apply —
        // the same exemption jquery.hotkeys made for direct bindings. Enter with a
        // command modifier is left alone, as 'Shift+return return' also was.
        this.$('.prompt').on('keydown', event => {
            if (event.key === 'Enter' && !Keys.mod(event)) {
                this.onExecute(event);
            }
        });
        this.$('.prompt').on('keyup', event => {
            if (event.key === 'ArrowUp') {
                this.onUpKeyPress(event);
            }
        });
        this.$('.prompt').on('keyup', event => {
            if (event.key === 'ArrowDown') {
                this.onDownKeyPress(event);
            }
        });
    },

    onClearClick(event) {
        event.preventDefault();
        App.execute('clear');
    },

    onCloseClick(event) {
        event.preventDefault();
        App.execute('toggleResults');
    },

    onUpKeyPress(event) {
        this.trigger('upKeyPress');
    },

    onDownKeyPress(event) {
        this.trigger('downKeyPress');
    },

    setPromptText(text) {
        this.$('.prompt').val(text);
        const prompt = this.$('.prompt')[0];
        if (text) {
            prompt.setSelectionRange(text.length, text.length);
        }
    },

    onExecute(event) {
        const input = this.$('.prompt').val();
        if (input) {
            if (!event.shiftKey) {
                this.trigger('execute', input.trim());
                this.$('.prompt').val('');
            }

            this.$('.prompt').css('overflow', 'hidden');
            this.$('.prompt').height(0);
            this.$('.prompt').height(this.$('.prompt')[0].scrollHeight);
        }
    },

    clear() {
        this.$('.script-result.welcome').remove();
    },

    serializeData() {
        const implicitVars = Object.entries(App.data.implicitVars ?? {}).map(([k, v]) => padRight(`  ${k}`, 20) + v);
        const shortcuts = Object.entries(App.data.shortcuts ?? {}).map(([k, v]) => padRight(`  ${k}`, 20) + v);

        return {
            grailsVersion: App.data.grailsVersion,
            groovyVersion: App.data.groovyVersion,
            implicitVars,
            shortcuts,
        };
    },
});
