import { fadeIn, fadeOut } from '../../app/util/dom.js';

const createAnimation = () => {
    let resolve, reject;
    const finished = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });
    const animation = {
        cancelled: false,
        finished,
        cancel() {
            this.cancelled = true;
            reject(new Error('cancelled'));
        },
        finish() {
            resolve();
        },
    };
    return animation;
};

describe('dom fade helpers', () => {
    let el, animations, spinner;

    beforeEach(() => {
        el = document.createElement('i');
        el.style.display = 'none';
        animations = [];
        spinner = createAnimation();
        el.animate = jasmine.createSpy('animate').and.callFake(() => {
            const animation = createAnimation();
            animations.push(animation);
            return animation;
        });
        el.getAnimations = jasmine.createSpy('getAnimations').and.callFake(() => [spinner, ...animations]);
    });

    it('cancels only an active fade, leaving unrelated animations running', () => {
        fadeIn(el, 100);
        expect(el.style.display).toBe('');
        expect(animations.length).toBe(1);

        fadeIn(el, 100);
        expect(animations[0].cancelled).toBe(true);
        expect(animations[1].cancelled).toBe(false);
        expect(spinner.cancelled).toBe(false);
        expect(el.getAnimations).not.toHaveBeenCalled();
    });

    it('hides the element when fadeOut finishes', async () => {
        el.style.display = '';
        fadeOut(el, 100);
        expect(el.style.display).toBe('');

        animations[0].finish();
        await animations[0].finished;
        expect(el.style.display).toBe('none');
    });

    it('keeps the element visible when fadeIn cancels an in-flight fadeOut', async () => {
        el.style.display = '';
        fadeOut(el, 100);
        fadeIn(el, 100);

        expect(animations[0].cancelled).toBe(true);
        expect(spinner.cancelled).toBe(false);

        await animations[0].finished.catch(() => {});
        expect(el.style.display).toBe('');
    });

    it('clears a finished fade so a later fade does not cancel it again', async () => {
        fadeIn(el, 100);
        animations[0].finish();
        await animations[0].finished;

        fadeIn(el, 100);
        expect(animations[0].cancelled).toBe(false);
        expect(spinner.cancelled).toBe(false);
    });
});
