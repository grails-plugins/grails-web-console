// A minimal event emitter: on, off and trigger with space-separated event
// names and an optional context, and listenTo/stopListening for subscriptions
// one object holds on others.
export class Emitter {

    on(names, callback, context) {
        this._events ??= {};
        for (const name of names.split(/\s+/)) {
            (this._events[name] ??= []).push({callback, context});
        }
        return this;
    }

    off(names, callback, context) {
        if (!this._events) {
            return this;
        }
        for (const name of names ? names.split(/\s+/) : Object.keys(this._events)) {
            const handlers = this._events[name] ?? [];
            this._events[name] = handlers.filter(handler =>
                (callback && handler.callback !== callback) || (context && handler.context !== context));
        }
        return this;
    }

    trigger(name, ...args) {
        // a copy, so a handler can unsubscribe while the event is dispatched
        for (const {callback, context} of [...(this._events?.[name] ?? [])]) {
            callback.apply(context ?? this, args);
        }
        return this;
    }

    // Subscribes to another emitter, remembering it so stopListening can undo
    // the subscriptions to it, or to every emitter at once.
    listenTo(other, names, callback) {
        other.on(names, callback, this);
        (this._listening ??= []).push({other, names, callback});
        return this;
    }

    stopListening(other) {
        const [stopping, keeping] = [[], []];
        for (const listening of this._listening ?? []) {
            (!other || listening.other === other ? stopping : keeping).push(listening);
        }
        for (const {other, names, callback} of stopping) {
            other.off(names, callback, this);
        }
        this._listening = keeping;
        return this;
    }
}
