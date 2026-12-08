import * as assert from 'assert';
import { ScxmlSimulator } from '../simulator';

suite('Complete standard ECMAScript Math allowlist', () => {
  function run(expr: string, condition: string): void {
    const xml = `<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="check"><datamodel><data id="result" expr="0"/></datamodel><state id="check"><onentry><assign location="result" expr="${expr.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}"/></onentry><transition cond="${condition.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}" target="pass"/><transition target="fail"/></state><final id="pass"/><final id="fail"/></scxml>`;
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.deepStrictEqual(snapshot.active, ['pass'], snapshot.trace.map(x => x.message).join('\n'));
    assert.ok(!snapshot.trace.some(x => x.kind === 'error'));
  }
  const cases: Array<[string,string]> = [
    ['Math.acos(1)', 'result == 0'], ['Math.acosh(1)', 'result == 0'],
    ['Math.asin(0)', 'result == 0'], ['Math.asinh(0)', 'result == 0'],
    ['Math.atan(0)', 'result == 0'], ['Math.atan2(0,1)', 'result == 0'],
    ['Math.atanh(0)', 'result == 0'], ['Math.clz32(1)', 'result == 31'],
    ['Math.cos(0)', 'result == 1'], ['Math.cosh(0)', 'result == 1'],
    ['Math.exp(0)', 'result == 1'], ['Math.expm1(0)', 'result == 0'],
    ['Math.fround(1.5)', 'result == 1.5'], ['Math.hypot(3,4)', 'result == 5'],
    ['Math.imul(3,4)', 'result == 12'], ['Math.log(1)', 'result == 0'],
    ['Math.log10(100)', 'result == 2'], ['Math.log1p(0)', 'result == 0'],
    ['Math.log2(8)', 'result == 3'], ['Math.sin(0)', 'result == 0'],
    ['Math.sinh(0)', 'result == 0'], ['Math.tan(0)', 'result == 0'],
    ['Math.tanh(0)', 'result == 0'],
    ['Math.LN10', 'result > 2 && result < 3'],
    ['Math.LN2', 'result > 0 && result < 1'],
    ['Math.LOG10E', 'result > 0 && result < 1'],
    ['Math.LOG2E', 'result > 1 && result < 2'],
    ['Math.SQRT1_2', 'result > 0 && result < 1'],
    ['Math.SQRT2', 'result > 1 && result < 2'],
    ['Math.random()', 'result >= 0 && result < 1'],
  ];
  for (const [expr, condition] of cases) test(expr, () => run(expr,condition));
  test('prototype constructors are not callable', () => {
    const xml = `<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="check"><state id="check"><onentry><log expr="Math.constructor(1)"/></onentry></state></scxml>`;
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.ok(snapshot.trace.some(x => x.kind === 'error'));
  });
});
