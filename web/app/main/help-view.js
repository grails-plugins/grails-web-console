import { App } from '../app.js';
import { help } from './templates.js';

export const HelpView = Marionette.View.extend({

    template: help,

    triggers: {
        'click .close-it': 'toggle:help',
    },

    className: 'full-height help-view',

    serializeData() {
        return {
            implicitVars: App.data.implicitVars,
            shortcuts: App.data.shortcuts,
        };
    },
});
