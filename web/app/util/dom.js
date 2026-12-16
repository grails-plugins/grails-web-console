// The handful of DOM conveniences the console uses in place of jQuery.

export const $ = (selector, root = document) => root.querySelector(selector);

export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// One element from a string of markup
export const createElement = markup => {
    const template = document.createElement('template');
    template.innerHTML = String(markup).trim();
    return template.content.firstElementChild;
};

const activeFades = new WeakMap();

// A fade cancels one still running, so the last call wins, as jQuery's queue
// had it, without cancelling unrelated animations such as CSS spinners
const startFade = (el, keyframes, duration) => {
    activeFades.get(el)?.cancel();
    const animation = el.animate(keyframes, duration);
    activeFades.set(el, animation);
    const clear = () => {
        if (activeFades.get(el) === animation) activeFades.delete(el);
    };
    animation.finished.then(clear, clear);
    return animation;
};

// Shows an element hidden with display: none, fading it in
export const fadeIn = (el, duration) => {
    el.style.display = '';
    startFade(el, [{opacity: 0}, {opacity: 1}], duration);
};

// Fades an element out, then hides it with display: none
export const fadeOut = (el, duration) => {
    startFade(el, [{opacity: 1}, {opacity: 0}], duration).finished
        .then(() => el.style.display = 'none', () => {});
};
