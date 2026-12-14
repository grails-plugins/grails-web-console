import { App } from '../app.js';

export const HelpView = Marionette.View.extend({

    template: 'main/help',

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
