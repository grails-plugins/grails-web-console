import { Result } from '../../app/result/result-model.js';
import { ResultView } from '../../app/result/result-view.js';

describe('ResultView', () => {
    let model, view;

    beforeEach(() => {
        model = new Result();
        view = new ResultView({model});
    });

    it('should convertTreeNode', () => {
        model.set({
            input: 'test',
            exception: {
                message: 'test-name',
                stackTrace: {
                    a: 'a',
                    b: 'b',
                },
            },
        });

        let result = view.serializeData();

        expect(result.resultTree).toEqual({
            name: 'test-name',
            children: [
                {name: 'a', value: 'a'},
                {name: 'b', value: 'b'},
            ],
        });

        model.set({
            input: 'test',
            exception: {
                message: 'test-name',
                stackTrace: ['aaa', 'bbb', 'ccc'],
            },
        });

        result = view.serializeData();

        expect(result.resultTree).toEqual({
            name: 'test-name',
            children: [
                {name: 'aaa'},
                {name: 'bbb'},
                {name: 'ccc'},
            ],
        });
    });
});
