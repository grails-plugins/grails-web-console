import { App } from '../app.js';
import { Keys } from '../util/keys.js';
import { padRight } from '../util/util.js';
import { View } from '../util/view.js';
import { ResultView } from './result-view.js';
import { results } from './templates.js';

// The results pane: a toolbar, the welcome text, one ResultView per execution
// in .inner, and the prompt for running a line inline.
export class ResultCollectionView extends View {

    constructor(options) {
        super({
            ...options,
            template: results,
            className: 'results-view',
            events: {
                'click .clear': 'onClearClick',
                'click .close-it': 'onCloseClick',
            },
        });

        this.children = [];

        this.listenTo(App.settings, 'change:results.wrapText', this.setWrap);
        this.listenTo(App.settings, 'change:results.showInput', this.setShowInput);
        this.listenTo(this.collection, 'add', this.addChild);
        this.listenTo(this.collection, 'reset', this.renderChildren);
    }

    // Rendered when first shown and appended to as results arrive; a reset
    // removes them but keeps the rest of the pane, as cleared.
    renderChildren() {
        this.children.forEach(child => {
            this.stopListening(child);
            child.destroy();
        });
        this.children = [];
        this.collection.each(model => this.addChild(model));
    }

    addChild(model) {
        const child = new ResultView({model});
        this.children.push(child);
        this.listenTo(child, 'complete', this.scrollToNewest);
        this.$('.inner').append(child.render().el);
        // once the browser has laid it out
        setTimeout(() => this.scrollToNewest());
    }

    // The newest result is the last, just above the prompt, so this scrolls to
    // the end of the pane
    scrollToNewest() {
        const section = this.$('.script-result-section');
        section.scrollTo({top: section.scrollHeight, behavior: 'smooth'});
    }

    setWrap() {
        this.$('.script-result-section').classList.toggle('wrap', !!App.settings.get('results.wrapText'));
    }

    setShowInput() {
        this.$('.script-result-section').classList.toggle('hide-input', !App.settings.get('results.showInput'));
    }

    onRender() {
        this.renderChildren();
        this.setWrap();
        this.setShowInput();

        // Bound directly to the field, so the guards in Keys do not apply —
        // the same exemption jquery.hotkeys made for direct bindings. Enter with a
        // command modifier is left alone, as 'Shift+return return' also was.
        const prompt = this.$('.prompt');
        this.listen(prompt, 'keydown', event => {
            if (event.key === 'Enter' && !Keys.mod(event)) {
                this.onExecute(event);
            }
        });
        this.listen(prompt, 'keyup', event => {
            if (event.key === 'ArrowUp') {
                this.onUpKeyPress(event);
            } else if (event.key === 'ArrowDown') {
                this.onDownKeyPress(event);
            }
        });
    }

    onDestroy() {
        this.children.forEach(child => child.destroy());
    }

    onClearClick(event) {
        event.preventDefault();
        App.execute('clear');
    }

    onCloseClick(event) {
        event.preventDefault();
        App.execute('toggleResults');
    }

    onUpKeyPress(event) {
        this.trigger('upKeyPress');
    }

    onDownKeyPress(event) {
        this.trigger('downKeyPress');
    }

    setPromptText(text) {
        const prompt = this.$('.prompt');
        prompt.value = text ?? '';
        if (text) {
            prompt.setSelectionRange(text.length, text.length);
        }
    }

    onExecute(event) {
        const prompt = this.$('.prompt');
        const input = prompt.value;
        if (input) {
            if (!event.shiftKey) {
                this.trigger('execute', input.trim());
                prompt.value = '';
            }

            // Grow the prompt to fit what it holds. The height set is of the
            // content box, and the prompt is border-box, so its padding and
            // border are added back.
            const style = getComputedStyle(prompt);
            const chrome = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth']
                .reduce((sum, property) => sum + parseFloat(style[property]), 0);
            prompt.style.overflow = 'hidden';
            prompt.style.height = `${chrome}px`;
            prompt.style.height = `${prompt.scrollHeight + chrome}px`;
        }
    }

    clear() {
        this.$('.script-result.welcome')?.remove();
    }

    serializeData() {
        const implicitVars = Object.entries(App.data.implicitVars ?? {}).map(([k, v]) => padRight(`  ${k}`, 20) + v);
        const shortcuts = Object.entries(App.data.shortcuts ?? {}).map(([k, v]) => padRight(`  ${k}`, 20) + v);

        return {
            grailsVersion: App.data.grailsVersion,
            groovyVersion: App.data.groovyVersion,
            implicitVars,
            shortcuts,
        };
    }
}
