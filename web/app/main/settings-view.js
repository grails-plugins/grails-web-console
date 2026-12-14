import { App } from '../app.js';
import { View } from '../util/view.js';
import { settings } from './templates.js';

export class SettingsView extends View {

    constructor(options) {
        super({
            ...options,
            template: settings,
            tagName: 'ul',
            className: 'dropdown-menu dropdown-menu-end settings',
            events: {
                'click .setting': 'onSettingClick',
                'click .help': 'onHelpClick',
            },
        });
        this.listenTo(this.model, 'change', this.render);
    }

    onRender() {
        this.$('.orientation-horizontal').toggleClass('selected', this.model.get('orientation') === 'horizontal');
        this.$('.orientation-vertical').toggleClass('selected', this.model.get('orientation') === 'vertical');
        this.$('.results-wrap').toggleClass('selected', this.model.get('results.wrapText'));
        this.$('.show-files').toggleClass('selected', !this.model.get('layout.west.isClosed'));
        this.$('.show-results').toggleClass('selected', this.model.get('results.showPane'));
        this.$('.show-input').toggleClass('selected', this.model.get('results.showInput'));
        this.$('.auto-import-domains').toggleClass('selected', this.model.get('editor.autoImportDomains'));
        this.$('.warn-before-exit').toggleClass('selected', this.model.get('editor.warnBeforeExit'));
        this.$('.theme').each((index, el) => {
            const $el = $(el);
            $el.toggleClass('selected', this.model.get('theme') === $el.data('theme'));
        });
    }

    onSettingClick(event) {
        event.preventDefault();
        event.stopPropagation();
        const $el = $(event.currentTarget);
        if ($el.is('.orientation-horizontal')) {
            this.model.set('orientation', 'horizontal');
        } else if ($el.is('.orientation-vertical')) {
            this.model.set('orientation', 'vertical');
        } else if ($el.is('.results-wrap')) {
            this.model.toggle('results.wrapText');
        } else if ($el.is('.show-results')) {
            this.model.toggle('results.showPane');
        } else if ($el.is('.show-files')) {
            this.model.toggle('layout.west.isClosed');
        } else if ($el.is('.show-input')) {
            this.model.toggle('results.showInput');
        } else if ($el.is('.auto-import-domains')) {
            this.model.toggle('editor.autoImportDomains');
        } else if ($el.is('.warn-before-exit')) {
            this.model.toggle('editor.warnBeforeExit');
        } else if ($el.is('.theme')) {
            this.model.set('theme', $el.data('theme'));
        }
        this.model.save();
    }

    onHelpClick(event) {
        event.preventDefault();
        event.stopPropagation();
        App.execute('help');
    }
}
