import {assert} from "./assert.js"
import * as all from "./assert.js"
import {inner} from "./fixture_link_twice_namespace.js"
import {missing} from "./fixture_link_twice_namespace.js"
export default () => [assert, all, inner, missing]
export {assert as again}
