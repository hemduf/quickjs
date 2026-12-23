import { assert } from "./assert.js";

// A WeakRef that dies while the weak references of its target are reset. The
// map and the registry outlive the targets: they must not be freed first.
const map = new WeakMap();
const registry = new FinalizationRegistry(() => {});

// The WeakRef is the value of an entry whose key is its own target.
for (const make of [() => ({}), () => Symbol()]) {
    let target = make();
    map.set(target, new WeakRef(target));
    assert(map.get(target).deref() === target);
    target = undefined;
}

// Freeing the first symbol frees an object that holds the second symbol and a
// WeakRef to it, in both orders.
for (const makeValue of [
    symbol => ({ symbol, ref: new WeakRef(symbol) }),
    symbol => ({ ref: new WeakRef(symbol), symbol }),
]) {
    let first = Symbol();
    map.set(first, makeValue(Symbol()));
    assert(typeof map.get(first).ref.deref(), "symbol");
    first = undefined;
}

// The held value is a WeakRef to the target of the registration.
for (const make of [() => ({}), () => Symbol()]) {
    let target = make();
    registry.register(target, new WeakRef(target));
    target = undefined;
}

// A WeakRef that outlives its target still answers.
let key = Symbol();
map.set(key, Symbol());
const survivor = new WeakRef(map.get(key));
assert(typeof survivor.deref(), "symbol");
key = undefined;
assert(survivor.deref(), undefined);
