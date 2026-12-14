import { File } from '../entities/file-model.js';
import { View } from '../util/view.js';
import { ScriptsView } from './scripts-view.js';
import { filesSection } from './templates.js';

export class FilesSectionView extends View {

    constructor(options) {
        super({
            ...options,
            template: filesSection,
            className: 'modal-dialog files-section-view',
            events: {
                'submit form.file-info': 'onSave',
                'click button.save': 'onSave',
            },
        });

        this.scriptsView = new ScriptsView({
            collection: this.collection,
            showDelete: false,
            showCollapse: false,
            pickFiles: true,
        });

        this.listenTo(this.scriptsView, 'file:selected', this.onFileSelected);
    }

    onRender() {
        this.$('.store').replaceChildren(this.scriptsView.render().el);
    }

    onDestroy() {
        this.scriptsView.destroy();
    }

    onFileSelected(file) {
        this.setName(file.get('name'));
    }

    onSave(event) {
        event.preventDefault();
        const fileName = this.$('input.file-name').value;

        if (!fileName) {
            alert('File name is required.');
        } else {
            const store = this.collection.store;
            let path = this.collection.path;
            if (path[path.length - 1] !== '/') {
                path += '/';
            }

            const file = new File({
                name: fileName,
                path,
                type: 'file',
            });

            file.store = store;
            this.trigger('save', file);
        }
    }

    setName(name) {
        this.$('input.file-name').value = name;
    }
}
