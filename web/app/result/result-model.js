import { App } from '../app.js';
import { request } from '../util/http.js';
import { Model } from '../util/model.js';

export class Result extends Model {

    isSuccess() {
        return !this.get('exception') && !this.get('error');
    }

    execute() {
        this.set('loading', true);

        const postData = {
            autoImportDomains: App.settings.get('editor.autoImportDomains'),
            code: this.get('input'),
        };

        // Include Spring Security CSRF token as parameter if available
        if (App.data.springSecurityCsrfToken && App.data.springSecurityCsrfParameter) {
            postData[App.data.springSecurityCsrfParameter] = App.data.springSecurityCsrfToken;
        }

        console.info('Executing script...');

        return request(App.createLink('execute'), {method: 'POST', form: postData}).then(response => {
            this.set({
                loading: false,
                totalTime: response.totalTime,
                exception: response.exception,
                result: response.result,
                output: response.output,
                console: response.console,
            });

            response.console?.forEach(it => {
                const entry = JSON.parse(it);

                if (entry) {
                    console[entry.method](...entry.args);
                } else {
                    console.warn('Failed to marshall object');
                }
            });

            if (response.exception) {
                console.log('%cScript threw an exception', 'color:#ff5555');
                console.groupCollapsed(response.exception.message);
                for (const item of response.exception.stackTrace) {
                    console.log(item);
                }
                console.groupEnd();
            } else {
                console.log(`≫ ${response.result}`);
            }

            console.info(`Script finished in ${response.totalTime} ms.`);
        }).catch(error => {
            console.log(`%c${error.message}`, 'color:#ff5555');
            this.set({
                loading: false,
                error: error.message,
            });
        });
    }
}
