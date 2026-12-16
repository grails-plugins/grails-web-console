import { App } from '../app.js';

// The console's requests to its own controller. Same-origin requests carry the
// CSRF token — Spring Security's when the page was given one, the console's own
// otherwise — and X-Requested-With, as jQuery's did. A response that is not 2xx,
// or not JSON — a login page after the session has expired — rejects with an
// HttpError holding the status and body.

export class HttpError extends Error {

    constructor(status, responseText) {
        super(status ? `Server returned ${status}: ${responseText}` : 'Server not found.');
        this.status = status;
        this.responseText = responseText;
    }
}

const sameOrigin = url => new URL(url, window.location.href).origin === window.location.origin;

const headersFor = url => {
    const headers = {};
    const data = App.data;
    if (sameOrigin(url) && data) {
        headers['X-Requested-With'] = 'XMLHttpRequest';
        if (data.springSecurityCsrfToken && data.springSecurityCsrfHeader) {
            headers[data.springSecurityCsrfHeader] = data.springSecurityCsrfToken;
        } else if (data.csrfToken) {
            headers['X-CSRFToken'] = data.csrfToken;
        }
    }
    return headers;
};

// options.json sends a JSON body, options.form a form-encoded one
export const request = async (url, {method = 'GET', json, form} = {}) => {
    const headers = headersFor(url);
    let body;
    if (json !== undefined) {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(json);
    } else if (form !== undefined) {
        body = new URLSearchParams(form);
    }

    let response;
    try {
        response = await fetch(url, {method, headers, body, credentials: 'same-origin'});
    } catch (e) {
        throw new HttpError(0, '');
    }
    const text = await response.text();
    if (!response.ok) {
        throw new HttpError(response.status, text);
    }
    try {
        return JSON.parse(text);
    } catch (e) {
        throw new HttpError(response.status, text);
    }
};
