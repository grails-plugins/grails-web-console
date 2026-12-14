import { App } from '../../app/app.js';
import { HttpError, request } from '../../app/util/http.js';

describe('request', () => {
    let calls, response, savedData;

    beforeEach(() => {
        calls = [];
        response = {ok: true, status: 200, text: () => Promise.resolve('{"a":1}')};
        window.fetch = (url, init) => {
            calls.push({url, init});
            return Promise.resolve(response);
        };
        savedData = App.data;
    });

    afterEach(() => {
        delete window.fetch;
        App.data = savedData;
    });

    it('sends the console CSRF token and parses JSON', async () => {
        App.data = {csrfToken: 'tok'};
        expect(await request('/console/listFiles?path=%2F')).toEqual({a: 1});
        expect(calls[0].init.method).toBe('GET');
        expect(calls[0].init.headers).toEqual({'X-Requested-With': 'XMLHttpRequest', 'X-CSRFToken': 'tok'});
    });

    it('prefers the Spring Security token', async () => {
        App.data = {csrfToken: 'tok', springSecurityCsrfToken: 'spring', springSecurityCsrfHeader: 'X-XSRF-TOKEN'};
        await request('/console/execute', {method: 'POST', form: {code: '1 + 1', autoImportDomains: true}});
        expect(calls[0].init.headers['X-XSRF-TOKEN']).toBe('spring');
        expect(calls[0].init.headers['X-CSRFToken']).toBeUndefined();
        expect(String(calls[0].init.body)).toBe('code=1+%2B+1&autoImportDomains=true');
    });

    it('sends JSON bodies', async () => {
        App.data = {};
        await request('/console/file', {method: 'PUT', json: {text: 'x'}});
        expect(calls[0].init.headers['Content-Type']).toBe('application/json');
        expect(calls[0].init.body).toBe('{"text":"x"}');
    });

    it('sends no token to another origin', async () => {
        App.data = {csrfToken: 'tok'};
        await request('https://elsewhere.example/console/execute');
        expect(calls[0].init.headers).toEqual({});
    });

    it('rejects with the status and body of a failed response', async () => {
        App.data = {};
        response = {ok: false, status: 400, text: () => Promise.resolve('{"error":"nope"}')};
        const error = await request('/console/file').catch(e => e);
        expect(error).toEqual(jasmine.any(HttpError));
        expect(error.status).toBe(400);
        expect(error.responseText).toBe('{"error":"nope"}');
        expect(error.message).toBe('Server returned 400: {"error":"nope"}');
    });

    it('rejects a response that is not JSON', async () => {
        App.data = {};
        response = {ok: true, status: 200, text: () => Promise.resolve('<html>login</html>')};
        const error = await request('/console/execute').catch(e => e);
        expect(error).toEqual(jasmine.any(HttpError));
        expect(error.message).toBe('Server returned 200: <html>login</html>');
    });

    it('reports an unreachable server', async () => {
        App.data = {};
        window.fetch = () => Promise.reject(new TypeError('Failed to fetch'));
        const error = await request('/console/execute').catch(e => e);
        expect(error.message).toBe('Server not found.');
    });
});
