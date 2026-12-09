import * as assert from 'assert';
import { ScxmlSimulator } from '../simulator';

suite('ECMAScript array splice/reverse/sort simulator regression', () => {
  test('array methods mutate in place and lead to explicit pass final', () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="start">
  <datamodel>
    <data id="a" expr="[5, 1, 3, 2]"/>
    <data id="removed" expr="[]"/>
    <data id="result" expr="0"/>
  </datamodel>
  <state id="start">
    <onentry><assign location="removed" expr="a.splice(1, 2, 8, 7)"/></onentry>
    <transition cond="removed.length == 2 &amp;&amp; removed[0] == 1 &amp;&amp; removed[1] == 3 &amp;&amp; a.length == 4 &amp;&amp; a[1] == 8 &amp;&amp; a[2] == 7" target="reverse"/>
    <transition target="fail"/>
  </state>
  <state id="reverse">
    <onentry><assign location="result" expr="a.reverse()[0]"/></onentry>
    <transition cond="result == 2 &amp;&amp; a[3] == 5" target="sort"/>
    <transition target="fail"/>
  </state>
  <state id="sort">
    <onentry><assign location="result" expr="a.sort()[0]"/></onentry>
    <transition cond="result == 2 &amp;&amp; a[0] == 2 &amp;&amp; a[1] == 5 &amp;&amp; a[2] == 7 &amp;&amp; a[3] == 8" target="pass"/>
    <transition target="fail"/>
  </state>
  <final id="pass"/>
  <final id="fail"/>
</scxml>
`;
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.strictEqual(snapshot.completed, true);
    assert.deepStrictEqual(snapshot.active, ['pass'], snapshot.trace.map(x => x.message).join('\n'));
    assert.deepStrictEqual(snapshot.dataModel.a, [2, 5, 7, 8]);
    assert.deepStrictEqual(snapshot.dataModel.removed, [1, 3]);
    assert.ok(!snapshot.trace.some(x => x.kind === 'error'));
  });
});
