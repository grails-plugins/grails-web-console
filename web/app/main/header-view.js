import { App } from '../app.js';
import { View } from '../util/view.js';
import { SettingsView } from './settings-view.js';
import { header } from './templates.js';

export class HeaderView extends View {

    constructor(options) {
        super({...options, template: header, className: 'navbar fixed-top'});
        this.listenTo(App, 'file:show', this.onFileShow);
    }

    onFileShow(file) {
        const name = file.get('name');
        const title = this.$('.title span');
        if (name) {
            title.textContent = name;
            title.classList.remove('d-none');
        } else {
            title.classList.add('d-none');
        }
    }

    onRender() {
        this.settingsView = new SettingsView({model: App.settings});
        this.$('.settings-btn-group').append(this.settingsView.render().el);
        this.settingsView.render();
    }

    onDestroy() {
        this.settingsView.destroy();
    }
}
