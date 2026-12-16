import { App } from '../../app/app.js';
import { Router } from '../../app/main/router.js';

describe('Router', () => {
    let router;

    beforeEach(() => {
        router = new Router();
        spyOn(router, 'newFile');
        spyOn(router, 'openFile');
        spyOn(App, 'okToCloseCurrentFile').and.returnValue(true);
    });

    afterEach(() => {
        window.removeEventListener('hashchange', router.onHashChange);
        window.location.hash = '';
    });

    it('starts a new file for #new and an empty fragment', () => {
        router.load('new');
        router.load('');
        expect(router.newFile).toHaveBeenCalledTimes(2);
        expect(router.openFile).not.toHaveBeenCalled();
    });

    it('opens <store>:<path>, splitting at the first colon', () => {
        router.load('remote:C:/scripts/a.groovy');
        expect(router.openFile).toHaveBeenCalledWith('remote', 'C:/scripts/a.groovy');
    });

    it('decodes what the browser encoded', () => {
        window.location.hash = 'local:/a <b> c.groovy';
        router.onHashChange();
        expect(router.openFile).toHaveBeenCalledWith('local', '/a <b> c.groovy');
    });

    it('does not reload the file it just navigated to', () => {
        router.showFile({store: 'local', id: '/a <b> c.groovy'});
        router.onHashChange();
        expect(router.openFile).not.toHaveBeenCalled();
    });

    it('round-trips names that contain escapes, # or %', () => {
        for (const id of ['/a%20b.groovy', '/c#d.groovy', '/100%.groovy']) {
            router.showFile({store: 'local', id});
            router.onHashChange();
            expect(router.openFile).not.toHaveBeenCalled();

            router.fragment = null; // as after a reload
            router.onHashChange();
            expect(router.openFile).toHaveBeenCalledWith('local', id);
            router.openFile.calls.reset();
        }
        expect(window.location.hash).toBe('#local:/100%25.groovy');
    });

    it('asks before leaving unsaved changes, and puts the URL back if told no', () => {
        router.showFile({store: 'local', id: '/open.groovy'});
        App.okToCloseCurrentFile.and.returnValue(false);

        window.location.hash = 'local:/other.groovy';
        router.onHashChange();

        expect(App.okToCloseCurrentFile).toHaveBeenCalled();
        expect(router.openFile).not.toHaveBeenCalled();
        expect(window.location.hash).toBe('#local:/open.groovy');
    });

    it('goes ahead once leaving is allowed', () => {
        router.showFile({store: 'local', id: '/open.groovy'});

        window.location.hash = 'new';
        router.onHashChange();

        expect(router.newFile).toHaveBeenCalled();
    });

    it('updates the fragment for a new file', () => {
        router.showNew();
        expect(window.location.hash).toBe('#new');
    });
});
