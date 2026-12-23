// A weak record with a symbol as its key may still exist when the runtime is
// freed. Its value must not outlive the last garbage collection: a build with
// assertions aborts in JS_FreeRuntime() otherwise.
globalThis.symbols = [];
function symbol() {
    const s = Symbol();
    symbols.push(s);
    return s;
}

globalThis.map = new WeakMap();
map.set(symbol(), { a: 1 }); // a value that only the record holds
map.set(symbol(), map); // the map itself
const last = symbol();
map.set(last, { last }); // a value that holds its key

const target = symbol();
globalThis.registry = new FinalizationRegistry(() => {});
registry.register(target, { target }, target);
map.set(target, new WeakRef(target));

// a chain of symbols: each value is the key of the next record
let key = symbol();
for (let i = 0; i < 50000; ++i) {
    const next = Symbol();
    map.set(key, next);
    key = next;
}
