import { Result } from './result-model.js';

export const ResultCollection = Backbone.Collection.extend({

    // a function, not a method: Backbone reads model.prototype.idAttribute
    model: function (attrs, options) {
        return new Result(attrs, options);
    },
});
