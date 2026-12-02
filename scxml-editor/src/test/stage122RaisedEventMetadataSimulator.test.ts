import * as assert from 'assert';
import { ScxmlSimulator } from '../simulator';

suite('Stage 122 raised-event metadata conformance', () => {
  test('leaves unavailable metadata and data undefined for raise', () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<scxml xmlns="http://www.w3.org/2005/07/scxml"
       version="1.0"
       name="stage122_w3c_event_metadata"
       datamodel="ecmascript"
       initial="waiting">
  <state id="waiting">
    <onentry><raise event="metadata.check"/></onentry>
    <transition event="metadata.check"
      cond="_event.name === 'metadata.check' &amp;&amp;
            _event.type === 'internal' &amp;&amp;
            _event.sendid === undefined &amp;&amp;
            _event.origin === undefined &amp;&amp;
            _event.origintype === undefined &amp;&amp;
            _event.invokeid === undefined &amp;&amp;
            _event.data === undefined"
      target="pass"/>
    <transition event="metadata.check" target="fail"/>
  </state>
  <final id="pass"/>
  <final id="fail"/>
</scxml>`;
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.strictEqual(snapshot.completed, true);
    assert.deepStrictEqual(snapshot.active, ['pass']);
  });

  test('preserves explicit null and falsy event payloads', () => {
    const xml = `<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="waiting">
      <datamodel><data id="seen" expr="99"/></datamodel>
      <state id="waiting">
        <transition event="check" target="done"><assign location="seen" expr="_event.data"/></transition>
      </state>
      <final id="done"/>
    </scxml>`;
    for (const value of [null, false, 0, '']) {
      const simulator = new ScxmlSimulator(xml);
      simulator.initialize();
      const snapshot = simulator.dispatch('check', 'scheduled', { data: value }).snapshot;
      assert.strictEqual(snapshot.dataModel.seen, value);
    }
  });
});
