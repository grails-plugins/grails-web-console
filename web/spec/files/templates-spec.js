import { scripts } from '../../app/files/templates.js';

describe('files templates', () => {

    const render = (overrides = {}) => {
        const el = document.createElement('div');
        el.innerHTML = String(scripts({
            files: [],
            path: '/',
            currentDir: '',
            hasParent: false,
            currentStore: 'Local Storage',
            fileStores: [{storeName: 'local', displayName: 'Local Storage'}],
            showDelete: true,
            showCollapse: true,
            ...overrides,
        }));
        return el;
    };

    it('shows file names as text, not markup', () => {
        const el = render({files: [{id: '/<img src=x>.groovy', name: '<img src=x>.groovy', type: 'file'}]});
        expect(el.querySelector('img')).toBeNull();
        expect(el.querySelector('ul.files a.name').textContent).toBe('<img src=x>.groovy');
        expect(el.querySelector('ul.files li').dataset.fileId).toBe('/<img src=x>.groovy');
    });

    it('marks directories and only offers to delete files', () => {
        const el = render({files: [
            {id: '/dir', name: 'dir', type: 'dir'},
            {id: '/a.groovy', name: 'a.groovy', type: 'file'},
        ]});
        const [dir, file] = el.querySelectorAll('ul.files li');
        expect(dir.querySelector('i')).toHaveClass('bi-folder');
        expect(dir.querySelector('a.delete')).toBeNull();
        expect(file.querySelector('i')).toHaveClass('bi-file-earmark');
        expect(file.querySelector('a.delete')).not.toBeNull();
    });

    it('shows the loading, error and empty states', () => {
        expect(render({loading: true}).querySelector('.loading .bi-spin')).not.toBeNull();
        expect(render({error: true}).querySelector('.loading .bi-exclamation-triangle')).not.toBeNull();
        expect(render().querySelector('.message').textContent).toBe('No files');
    });
});
