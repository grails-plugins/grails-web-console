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
        const select = (selector, selected) => this.$(selector).classList.toggle('selected', !!selected);
        select('.orientation-horizontal', this.model.get('orientation') === 'horizontal');
        select('.orientation-vertical', this.model.get('orientation') === 'vertical');
        select('.results-wrap', this.model.get('results.wrapText'));
        select('.show-files', !this.model.get('layout.west.isClosed'));
        select('.show-results', this.model.get('results.showPane'));
        select('.show-input', this.model.get('results.showInput'));
        select('.auto-import-domains', this.model.get('editor.autoImportDomains'));
        select('.warn-before-exit', this.model.get('editor.warnBeforeExit'));
        for (const el of this.$$('.theme')) {
            el.classList.toggle('selected', this.model.get('theme') === el.dataset.theme);
        }
    }

    onSettingClick(event, el) {
        event.preventDefault();
        event.stopPropagation();
        if (el.matches('.orientation-horizontal')) {
            this.model.set('orientation', 'horizontal');
        } else if (el.matches('.orientation-vertical')) {
            this.model.set('orientation', 'vertical');
        } else if (el.matches('.results-wrap')) {
            this.model.toggle('results.wrapText');
        } else if (el.matches('.show-results')) {
            this.model.toggle('results.showPane');
        } else if (el.matches('.show-files')) {
            this.model.toggle('layout.west.isClosed');
        } else if (el.matches('.show-input')) {
            this.model.toggle('results.showInput');
        } else if (el.matches('.auto-import-domains')) {
            this.model.toggle('editor.autoImportDomains');
        } else if (el.matches('.warn-before-exit')) {
            this.model.toggle('editor.warnBeforeExit');
        } else if (el.matches('.theme')) {
            this.model.set('theme', el.dataset.theme);
        }
        this.model.save();
    }

    onHelpClick(event) {
        event.preventDefault();
        event.stopPropagation();
        App.execute('help');
    }
}
