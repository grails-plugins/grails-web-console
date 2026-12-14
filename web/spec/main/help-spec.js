import { App } from '../../app/app.js';
import { HelpView } from '../../app/main/help-view.js';

describe('HelpView', () => {
    let view;

    beforeEach(() => {
        view = new HelpView();
        document.body.append(view.render().el);
    });

    afterEach(() => {
        view.destroy();
    });

    it('should have right className', () => {
        expect(view.el).toHaveClass('help-view');
    });

    it('should serializeData', () => {
        App.data.implicitVars = {test: 'test'};
        expect(view.serializeData().implicitVars.test).toBe('test');
    });
});
