import { Settings } from '../app/entities/settings-model.js';
import { SettingsView } from '../app/main/settings-view.js';

describe('SettingsView', () => {
    let settings, view, $el;

    beforeEach(() => {
        settings = new Settings({
            'orientation': 'vertical',
            'results.wrapText': true,
            'theme': 'one-dark',
        });

        view = new SettingsView({model: settings});

        $el = $('<div></div>').appendTo('body');

        $el.append(view.render().$el);
    });

    afterEach(() => {
        view.destroy();
        $el.remove();
    });

    it('should preselect the correct settings', () => {
        expect(view.$('.orientation-horizontal')[0]).not.toHaveClass('selected');
        expect(view.$('.orientation-vertical')[0]).toHaveClass('selected');
        expect(view.$('.results-wrap')[0]).toHaveClass('selected');
        expect(view.$('.theme[data-theme="default"]')[0]).not.toHaveClass('selected');
        expect(view.$('.theme[data-theme="one-dark"]')[0]).toHaveClass('selected');
    });

    it('should handle click events', () => {
        view.$('.orientation-horizontal').click();
        expect(settings.get('orientation')).toBe('horizontal');
        expect(view.$('.orientation-horizontal')[0]).toHaveClass('selected');
        expect(view.$('.orientation-vertical')[0]).not.toHaveClass('selected');

        view.$('.results-wrap').click();
        expect(settings.get('results.wrapText')).toBe(false);
        expect(view.$('.results-wrap')[0]).not.toHaveClass('selected');

        view.$('.theme[data-theme="default"]').click();
        expect(settings.get('theme')).toBe('default');
        expect(view.$('.theme[data-theme="default"]')[0]).toHaveClass('selected');
        expect(view.$('.theme[data-theme="one-dark"]')[0]).not.toHaveClass('selected');
    });
});
