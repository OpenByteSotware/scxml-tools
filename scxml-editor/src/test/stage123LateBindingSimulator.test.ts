import * as assert from 'assert';
import { ScxmlSimulator } from '../simulator';

suite('Stage 123 late datamodel binding conformance', () => {
  test('declares state-local data at initialization and initializes it only on first entry', () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0"
       name="stage123_w3c_late_binding" datamodel="ecmascript"
       binding="late" initial="check">
  <datamodel><data id="rootValue" expr="280"/><data id="result" expr="0"/></datamodel>
  <state id="check">
    <transition cond="futureValue === undefined" target="future"/>
    <transition target="fail"/>
  </state>
  <state id="future">
    <datamodel><data id="futureValue" expr="rootValue + 1"/></datamodel>
    <onentry><assign location="result" expr="futureValue"/><assign location="futureValue" expr="futureValue + 1"/></onentry>
    <transition cond="result === 281 &amp;&amp; futureValue === 282" target="again"/>
    <transition cond="result === 282 &amp;&amp; futureValue === 283" target="pass"/>
    <transition target="fail"/>
  </state>
  <state id="again"><transition target="future"/></state>
  <final id="pass"/><final id="fail"/>
</scxml>`;
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.strictEqual(snapshot.completed, true);
    assert.deepStrictEqual(snapshot.active, ['pass']);
    assert.strictEqual(snapshot.dataModel.result, 282);
    assert.strictEqual(snapshot.dataModel.futureValue, 283);
  });
});
