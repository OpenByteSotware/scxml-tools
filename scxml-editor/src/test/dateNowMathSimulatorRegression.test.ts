import * as assert from 'assert';
import { ScxmlSimulator } from '../simulator';

suite('ECMAScript Date.now and Math simulator regression', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="check">
 <datamodel><data id="result" expr="0"/><data id="timestamp" expr="0"/></datamodel>
 <state id="check"><onentry>
 <assign location="result" expr="Math.abs(-7) + Math.floor(3.9) + Math.ceil(2.1) + Math.round(2.5) + Math.sqrt(16) + Math.pow(2,3) + Math.min(4,9) + Math.max(1,6) + Math.trunc(-3.9)"/>
 <assign location="timestamp" expr="Date.now()"/>
 </onentry><transition cond="result == 35 &amp;&amp; timestamp &gt; 0" target="pass"/><transition target="fail"/></state>
 <final id="pass"/><final id="fail"/>
</scxml>`;
  test('exact conversion/engine fixture reaches pass with epoch milliseconds', () => {
    const before = Date.now();
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    const after = Date.now();
    assert.strictEqual(snapshot.completed, true);
    assert.deepStrictEqual(snapshot.active, ['pass'], snapshot.trace.map(x => x.message).join('\n'));
    assert.strictEqual(snapshot.dataModel.result, 35);
    assert.strictEqual(typeof snapshot.dataModel.timestamp, 'number');
    assert.ok((snapshot.dataModel.timestamp as number) >= before);
    assert.ok((snapshot.dataModel.timestamp as number) <= after);
    assert.ok(!snapshot.trace.some(x => x.kind === 'error'));
  });
  test('Date.now works in data initializers and transition guards', () => {
    const chart = `<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="check"><datamodel><data id="started" expr="Date.now()"/></datamodel><state id="check"><transition cond="started &gt; 0 &amp;&amp; Date.now() &gt;= started" target="pass"/><transition target="fail"/></state><final id="pass"/><final id="fail"/></scxml>`;
    assert.deepStrictEqual(new ScxmlSimulator(chart).initialize().snapshot.active, ['pass']);
  });
  test('does not expose unrelated Date methods or constructors', () => {
    const chart = (expr: string) => `<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="check"><state id="check"><onentry><log expr="${expr}"/></onentry><transition event="error.execution" target="pass"/></state><final id="pass"/></scxml>`;
    for (const expression of ['Date.parse(1)', 'Date.UTC(2020)', 'Date.now(1)']) {
      const snapshot = new ScxmlSimulator(chart(expression)).initialize().snapshot;
      assert.deepStrictEqual(snapshot.active, ['pass'], expression);
      assert.ok(snapshot.trace.some(x => x.event === 'error.execution'), expression);
    }
  });
});
