import {assert} from "./assert.js"

// A module that fails to link stays loaded, and a second import links it
// again. The variables bound by the first attempt used to keep a reference
// each, and the runtime could not be freed.

async function load(name) {
    try {
        return (await import(name)).default
    } catch (e) {
        return e.name + ": " + e.message.split(" in module")[0]
    }
}

const missing = "SyntaxError: Could not find export 'missing'"
for (let i = 0; i < 3; i++)
    assert(await load("./fixture_link_twice.js"), missing)

// the child binds its exports before its parent fails
for (let i = 0; i < 3; i++)
    assert(await load("./fixture_link_twice_parent.js"), missing)
