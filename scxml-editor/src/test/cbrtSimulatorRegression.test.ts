import * as assert from 'assert';
import { ScxmlSimulator } from '../simulator';

suite('ECMAScript Math.cbrt simulator regression', () => {
  test('exact numeric_cbrt SCXML fixture reaches final pass', () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="check" name="numeric_cbrt">
<datamodel><data id="v0" expr="0"/><data id="v1" expr="0"/><data id="v2" expr="0"/><data id="v3" expr="0"/></datamodel>
<state id="check"><onentry><assign location="v0" expr="Math.cbrt(-27)"/><assign location="v1" expr="Math.cbrt(8)"/><assign location="v2" expr="Math.cbrt(0)"/><assign location="v3" expr="Math.cbrt(125)"/></onentry><transition cond="v0 &gt; -3.00001 &amp;&amp; v0 &lt; -2.99999 &amp;&amp; v1 &gt; 1.99999 &amp;&amp; v1 &lt; 2.00001 &amp;&amp; v2 &gt; -1e-05 &amp;&amp; v2 &lt; 1e-05 &amp;&amp; v3 &gt; 4.99999 &amp;&amp; v3 &lt; 5.00001" target="pass"/><transition target="fail"/></state>
<final id="pass"/><final id="fail"/>
</scxml>
`;
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.strictEqual(snapshot.completed, true);
    assert.deepStrictEqual(snapshot.active, ['pass'], snapshot.trace.map(x => x.message).join('\n'));
    for (const [name, expected] of Object.entries({v0: -3, v1: 2, v2: 0, v3: 5})) {
      assert.ok(Math.abs(Number(snapshot.dataModel[name]) - expected) < 1e-5, name);
    }
    assert.ok(!snapshot.trace.some(x => x.kind === 'error'));
  });
});
