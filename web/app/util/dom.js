// The handful of DOM conveniences the console uses in place of jQuery.

export const $ = (selector, root = document) => root.querySelector(selector);

export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// One element from a string of markup
export const createElement = markup => {
    const template = document.createElement('template');
    template.innerHTML = String(markup).trim();
    return template.content.firstElementChild;
};

// A fade cancels one still running, so the last call wins, as jQuery's queue
// had it
const cancelFades = el => el.getAnimations().forEach(animation => animation.cancel());

// Shows an element hidden with display: none, fading it in
export const fadeIn = (el, duration) => {
    cancelFades(el);
    el.style.display = '';
    el.animate([{opacity: 0}, {opacity: 1}], duration);
};

// Fades an element out, then hides it with display: none
export const fadeOut = (el, duration) => {
    cancelFades(el);
    el.animate([{opacity: 1}, {opacity: 0}], duration).finished
        .then(() => el.style.display = 'none', () => {});
};
