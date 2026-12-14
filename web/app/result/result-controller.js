import { ResultCollection } from './result-collection.js';
import { ResultCollectionView } from './result-collection-view.js';
import { Result } from './result-model.js';

export const Controller = Marionette.Object.extend({

    initialize(options) {
        this.history = new History();

        this.collection = new ResultCollection();
        this.resultsView = new ResultCollectionView({collection: this.collection});
        this.resultsView.on('execute', this.executeInline, this);
        this.resultsView.on('upKeyPress', this.onUpKeyPress, this);
        this.resultsView.on('downKeyPress', this.onDownKeyPress, this);
    },

    onUpKeyPress() {
        const text = this.history.getPrev();
        this.resultsView.setPromptText(text);
    },

    onDownKeyPress() {
        const text = this.history.getNext();
        this.resultsView.setPromptText(text);
    },

    executeInline(input) {
        this.history.add(input);
        this.execute(input);
    },

    execute(input) {
        const result = new Result({
            input,
        });

        result.execute();
        this.collection.add(result);
    },

    clear() {
        this.resultsView.clear();
        this.collection.reset();
    },
});

export class History {

    constructor() {
        this.array = [];
        this.resetIndex();
    }

    add(text) {
        this.array.push(text);
        this.resetIndex();
    }

    getPrev() {
        if (this.index > 0) {
            this.index--;
        }
        return this.array[this.index];
    }

    getNext() {
        if (this.index < this.array.length) {
            this.index++;
        }
        return this.index < this.array.length ? this.array[this.index] : '';
    }

    resetIndex() {
        this.index = this.array.length;
    }
}
