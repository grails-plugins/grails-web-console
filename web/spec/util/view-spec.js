import { html } from '../../app/util/html.js';
import { View } from '../../app/util/view.js';

class TestView extends View {

    constructor(options) {
        super({
            ...options,
            template: d => html`<button class="go">${d.label}</button><span class="out"></span>`,
            tagName: 'section',
            className: 'test-view',
            attributes: {'data-kind': 'test'},
            events: {
                'click .go': 'onGoClick',
                'click': () => {},
            },
        });
        this.clicks = [];
    }

    serializeData() {
        return {label: '<go>'};
    }

    onGoClick(event) {
        this.clicks.push(event.currentTarget);
    }
}

describe('View', () => {
    let view;

    beforeEach(() => {
        view = new TestView();
        document.body.append(view.render().el);
    });

    afterEach(() => {
        view.destroy();
    });

    it('builds its element from tagName, className and attributes', () => {
        expect(view.el.tagName).toBe('SECTION');
        expect(view.el).toHaveClass('test-view');
        expect(view.el.getAttribute('data-kind')).toBe('test');
    });

    it('renders its template from serializeData, escaped', () => {
        expect(view.$('.go').text()).toBe('<go>');
    });

    it('delegates events, so they survive a re-render', () => {
        view.render();
        view.$('.go')[0].click();
        expect(view.clicks).toEqual([view.$('.go')[0]]);
    });

    it('triggers render and calls onRender', () => {
        const spy = jasmine.createSpy('render');
        view.onRender = jasmine.createSpy('onRender');
        view.on('render', spy);
        view.render();
        expect(view.onRender).toHaveBeenCalled();
        expect(spy).toHaveBeenCalledWith(view);
    });

    it('removes itself and its listeners on destroy', () => {
        const source = new View();
        const spy = jasmine.createSpy('spy');
        const onDestroy = jasmine.createSpy('destroy');
        view.listenTo(source, 'ping', spy);
        view.on('destroy', onDestroy);
        const button = view.$('.go')[0];

        view.destroy();
        source.trigger('ping');
        button.click();

        expect(onDestroy).toHaveBeenCalledWith(view);
        expect(spy).not.toHaveBeenCalled();
        expect(view.clicks).toEqual([]);
        expect(document.body.contains(view.el)).toBe(false);
    });
});
