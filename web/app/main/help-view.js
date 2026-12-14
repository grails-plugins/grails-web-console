import { App } from '../app.js';
import { View } from '../util/view.js';
import { help } from './templates.js';

export class HelpView extends View {

    constructor(options) {
        super({
            ...options,
            template: help,
            className: 'full-height help-view',
            events: {
                'click .close-it': 'onCloseClick',
            },
        });
    }

    onCloseClick(event) {
        event.preventDefault();
        event.stopPropagation();
        this.trigger('toggle:help');
    }

    serializeData() {
        return {
            implicitVars: App.data.implicitVars,
            shortcuts: App.data.shortcuts,
        };
    }
}
