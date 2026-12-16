import { Collection } from '../util/model.js';
import { Result } from './result-model.js';

export class ResultCollection extends Collection {

    createModel(attributes) {
        return new Result(attributes);
    }
}
