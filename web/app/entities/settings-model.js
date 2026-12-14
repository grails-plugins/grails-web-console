const localStorageKey = 'gconsole.settings';

export const Settings = Backbone.Model.extend({

    defaults: {
        'orientation': 'vertical',
        'layout.west.isClosed': true,
        'layout.west.size': 250,
        'layout.east.size': '50%',
        'layout.south.size': '50%',
        'results.showPane': true,
        'results.wrapText': true,
        'results.showInput': false,
        'editor.autoImportDomains': true,
        'editor.warnBeforeExit': true,
        'theme': 'default',
    },

    toggle(attribute) {
        return this.set(attribute, !this.get(attribute));
    },

    save() {
        localStorage.setItem(localStorageKey, JSON.stringify(this));
    },

    load() {
        const json = JSON.parse(localStorage.getItem(localStorageKey)) || {};
        return this.set(json);
    },
});

// Singleton instance
let settingsInstance;

export const getSettings = () => {
    if (!settingsInstance) {
        settingsInstance = new Settings();
        settingsInstance.load();
    }
    return settingsInstance;
};
