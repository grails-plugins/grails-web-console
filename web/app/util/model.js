import { Emitter } from './events.js';

// Attributes with change events: set() fires change:<attribute> (model,
// value) for each attribute that changed, then change (model) once.
export class Model extends Emitter {

    constructor(attributes = {}) {
        super();
        this.attributes = {...attributes};
    }

    get id() {
        return this.attributes.id;
    }

    get(attribute) {
        return this.attributes[attribute];
    }

    set(attributes, value) {
        if (typeof attributes === 'string') {
            attributes = {[attributes]: value};
        }
        const changed = Object.entries(attributes ?? {}).filter(([key, value]) => this.attributes[key] !== value);
        for (const [key, value] of changed) {
            this.attributes[key] = value;
        }
        for (const [key, value] of changed) {
            this.trigger(`change:${key}`, this, value);
        }
        if (changed.length) {
            this.trigger('change', this);
        }
        return this;
    }

    toJSON() {
        return {...this.attributes};
    }
}

// An ordered list of models. A comparator keeps it sorted; add, remove and
// reset fire the events of the same name.
export class Collection extends Emitter {

    constructor(models = [], {comparator} = {}) {
        super();
        this.comparator = comparator;
        this.models = [];
        models.forEach(model => this._insert(model));
        this._sort();
    }

    // Subclasses build their own models from plain attributes
    createModel(attributes) {
        return new Model(attributes);
    }

    get length() {
        return this.models.length;
    }

    at(index) {
        return this.models[index];
    }

    each(callback) {
        this.models.forEach(callback);
    }

    find(predicate) {
        return this.models.find(predicate);
    }

    findById(id) {
        return this.find(model => model.id === id);
    }

    add(model) {
        model = this._insert(model);
        this._sort();
        this.trigger('add', model, this);
        return model;
    }

    remove(model) {
        const index = this.models.indexOf(model);
        if (index !== -1) {
            this.models.splice(index, 1);
            model.collection = null;
            this.trigger('remove', model, this);
        }
        return model;
    }

    reset(models = []) {
        this.models.forEach(model => model.collection = null);
        this.models = [];
        models.forEach(model => this._insert(model));
        this._sort();
        this.trigger('reset', this);
        return this;
    }

    toJSON() {
        return this.models.map(model => model.toJSON());
    }

    _insert(model) {
        if (!(model instanceof Model)) {
            model = this.createModel(model);
        }
        model.collection = this;
        this.models.push(model);
        return model;
    }

    _sort() {
        if (this.comparator) {
            const key = this.comparator;
            this.models.sort((a, b) => {
                const x = key(a), y = key(b);
                return x < y ? -1 : x > y ? 1 : 0;
            });
        }
    }
}
