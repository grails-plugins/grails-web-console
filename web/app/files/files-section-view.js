import { File } from '../entities/file-model.js';
import { ScriptsView } from './scripts-view.js';
import { filesSection } from './templates.js';

export const FilesSectionView = Marionette.View.extend({

    template: filesSection,

    regions: {
        filePathRegion: '.file-path-region',
        storeRegion: '.store',
    },

    attributes: {
        'class': 'modal-dialog files-section-view',
    },

    events: {
        'submit form.file-info': 'onSave',
        'click button.save': 'onSave',
    },

    initialize(options) {
        this.scriptsView = new ScriptsView({
            collection: this.collection,
            showDelete: false,
            showCollapse: false,
        });

        this.listenTo(this.scriptsView, 'render', this.resize);
        this.listenTo(this.scriptsView, 'file:selected', this.onFileSelected);
    },

    onRender() {
        this.showChildView('storeRegion', this.scriptsView);
    },

    onFileSelected(file) {
        this.setName(file.get('name'));
    },

    resize() {
        if (this.$el.is(':visible')) {
            const modalBodyHeight = this.$('.modal-content').height() - this.$('.modal-header').outerHeight() - this.$('.modal-footer').outerHeight();
            this.$('.modal-body').height(modalBodyHeight);

            const filesBodyHeight = modalBodyHeight - this.$('.files-header').outerHeight();
            this.$('.files-body').height(filesBodyHeight);
            this.$('.files-body div.store').height(filesBodyHeight);
            this.$('.files-body div.store .scripts').height(filesBodyHeight);

            const filesWrapperHeight = filesBodyHeight - this.$('.files-body div.store .scripts > .btn-toolbar').outerHeight() - this.$('.files-body div.store .scripts > .folder').outerHeight();
            this.$('.files-body div.store .scripts > .files-wrapper').height(filesWrapperHeight);
        }
    },

    onSave(event) {
        event.preventDefault();
        const fileName = this.$('input.file-name').val();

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
    },

    setName(name) {
        this.$('input.file-name').val(name);
    },
});
