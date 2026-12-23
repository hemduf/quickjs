import { assert } from "./assert.js";

// The realm of a bound function or of a proxy is the realm of its target.
// The lookup must not use native stack for each link of the chain.
const N = 100000;

let bound = function() {};
for (let i = 0; i < N; i++) {
    bound = bound.bind();
    delete bound.name; // each name holds the name of the target
}
assert(Reflect.construct(Array, [], bound).length, 0);
assert(Object.getPrototypeOf(Reflect.construct(Array, [], bound)), Array.prototype);

let proxy = function() {};
for (let i = 0; i < 100; i++) // other lookups of a proxy do use the stack
    proxy = new Proxy(proxy, { get() {} });
assert(Object.getPrototypeOf(Reflect.construct(Array, [], proxy)), Array.prototype);

// a revoked proxy in the chain still throws
const { proxy: revoked, revoke } = Proxy.revocable(function() {}, {});
let last = revoked.bind();
last.prototype = undefined;
revoke();
let error;
try {
    Reflect.construct(Array, [], last);
} catch (e) {
    error = e;
}
assert(error instanceof TypeError);
