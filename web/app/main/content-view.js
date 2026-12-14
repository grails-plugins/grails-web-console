import { App } from '../app.js';
import { Splitter } from '../util/splitter.js';
import { content } from './templates.js';

export const ContentView = Marionette.View.extend({

    template: content,

    attributes: {
        class: 'full-height',
    },

    regions: {
        centerRegion: '.center',
        westRegion: '.outer-west',
    },

    initialize(options) {
        this.listenTo(App.settings, 'change:orientation', this.updateInnerLayout);
        this.listenTo(App.settings, 'change:results.showPane', this.updateInnerLayout);
        this.listenTo(App.settings, 'change:layout.west.isClosed', this.updateOuterLayout);

        this.editorView = options.editorView;
        this.resultsView = options.resultsView;
        this.scriptsView = options.scriptsView;
    },

    onRender() {
        this.initLayout();

        this.showChildView('centerRegion', this.editorView);
        this.showChildView('westRegion', this.scriptsView);

        this.resultsView.render();

        this.updateInnerLayout();
    },

    // onRender fires before the view is in the document, so the panes cannot
    // measure their container yet; percentage sizes only resolve once attached.
    onAttach() {
        this.updateOuterLayout();
        this.updateInnerLayout();
    },

    refresh() {
        this.editorView.refresh();
        this.updateInnerLayout();
    },

    initLayout() {
        // west (scripts) | everything else
        this.layoutOuter = new Splitter(this.$el, {
            direction: 'horizontal',
            before: true,
            fixed: this.$('.outer-west'),
            flexible: this.$('.outer-center'),
            size: App.settings.get('layout.west.size'),
            onResizeEnd: size => {
                App.settings.set('layout.west.size', size);
                App.settings.save();
            },
        });

        // editor | results, side by side or stacked depending on orientation
        this.layoutEast = new Splitter(this.$('.outer-center'), {
            direction: 'horizontal',
            fixed: this.$('.east'),
            flexible: this.$('.center'),
            size: App.settings.get('layout.east.size'),
            onResize: () => this.editorView.refresh(),
            onResizeEnd: size => {
                App.settings.set('layout.east.size', size);
                App.settings.save();
            },
        });

        this.layoutSouth = new Splitter(this.$('.outer-center'), {
            direction: 'vertical',
            fixed: this.$('.south'),
            flexible: this.$('.center'),
            size: App.settings.get('layout.south.size'),
            onResize: () => this.editorView.refresh(),
            onResizeEnd: size => {
                App.settings.set('layout.south.size', size);
                App.settings.save();
            },
        });

        this.layoutEast.hide();
        this.layoutSouth.hide();
        if (App.settings.get('layout.west.isClosed')) {
            this.layoutOuter.hide();
        }
    },

    toggleScripts() {
        App.settings.set('layout.west.isClosed', !this.layoutOuter.isHidden());
        App.settings.save();
        this.updateOuterLayout();
    },

    updateOuterLayout() {
        if (App.settings.get('layout.west.isClosed')) {
            this.layoutOuter.hide();
        } else {
            this.layoutOuter.show();
        }
    },

    toggleResults() {
        App.settings.set('results.showPane', !App.settings.get('results.showPane'));
        App.settings.save();
        this.updateInnerLayout();
    },

    updateInnerLayout() {
        if (!App.settings.get('results.showPane')) {
            this.layoutSouth.hide();
            this.layoutEast.hide();
            this.editorView.refresh();
            return;
        }

        if (App.settings.get('orientation') === 'vertical') {
            this.$('.east').append(this.resultsView.el);
            this.layoutSouth.hide();
            this.layoutEast.show();
        } else {
            this.$('.south').append(this.resultsView.el);
            this.layoutEast.hide();
            this.layoutSouth.show();
        }
        this.editorView.refresh();
    },
});
