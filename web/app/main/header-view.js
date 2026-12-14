import { App } from '../app.js';
import { SettingsView } from './settings-view.js';
import { header } from './templates.js';

export const HeaderView = Marionette.View.extend({

    template: header,

    attributes: {
        class: 'navbar fixed-top',
    },

    initialize() {
        this.listenTo(App, 'file:show', this.onFileShow);
    },

    onFileShow(file) {
        const name = file.get('name');
        if (name) {
            this.$('.title span').text(name).removeClass('d-none');
        } else {
            this.$('.title span').addClass('d-none');
        }
    },

    onRender() {
        this.settingsView = new SettingsView({model: App.settings});
        this.$('.settings-btn-group').append(this.settingsView.render().$el);
        this.settingsView.render();
    },

    onDestroy() {
        this.settingsView.destroy();
    },
});
