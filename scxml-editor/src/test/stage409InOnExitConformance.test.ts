import * as assert from 'assert';
import { ScxmlSimulator } from '../simulator';

suite('W3C test409 In() exit and entry timing', () => {
  const xml = `<!-- W3C IRP assertion-preserving embedded transcription. -->
<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" name="test409" initial="s">
  <datamodel><data id="x" expr="0"/></datamodel>
  <state id="s">
    <onentry><raise event="go"/></onentry>
    <onexit><if cond="In('s')"><assign location="x" expr="1"/><else/><assign location="x" expr="100"/></if></onexit>
    <transition event="go" target="check"/>
  </state>
  <state id="check">
    <onentry><if cond="In('s')"><assign location="x" expr="x+100"/><else/><assign location="x" expr="x+9"/></if></onentry>
    <transition cond="x === 10" target="pass"/>
    <transition target="fail"/>
  </state>
  <final id="pass"/><final id="fail"/>
</scxml>`;

  test('onexit sees source active, onentry sees source inactive', () => {
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.strictEqual(snapshot.completed, true, snapshot.trace.map(item => item.message).join('\n'));
    assert.deepStrictEqual(snapshot.active, ['pass'], snapshot.trace.map(item => item.message).join('\n'));
    assert.strictEqual(snapshot.dataModel.x, 10);
    assert.ok(snapshot.trace.some(item => item.message === "If condition In('s'): true"));
    assert.ok(snapshot.trace.some(item => item.message === "If condition In('s'): false"));
  });
});
