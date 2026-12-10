import * as assert from 'assert';
import { validateScxmlSource } from '../scxml';

const ns = 'http://www.w3.org/2005/07/scxml';
const nested = `<scxml xmlns="${ns}" version="1.0" initial="s0" datamodel="ecmascript">
  <state id="s0" initial="s01">
    <invoke type="http://www.w3.org/TR/scxml/" autoforward="true"><content>
      <scxml xmlns="${ns}" version="1.0" initial="sub0" datamodel="ecmascript">
        <datamodel><data id="GetEventData">function(ev) { return ev.name; }</data></datamodel>
        <state id="sub0"><transition event="childToParent" target="subFinal"/></state>
        <final id="subFinal"/>
      </scxml>
    </content></invoke>
    <state id="s01">
      <datamodel><data id="GetEventData">function(ev) { return ev.name; }</data></datamodel>
      <transition event="childToParent" target="s02"/>
    </state>
    <state id="s02"><transition event="done.invoke" target="pass"/></state>
  </state>
  <final id="pass"/><final id="fail"/>
</scxml>`;

suite('Nested SCXML ID namespaces (W3C Test230a)', () => {
  test('allows same data ID in parent and inline invoked child', () => {
    const issues = validateScxmlSource(nested);
    assert.ok(!issues.some(issue => issue.code === 'schema.duplicateId'), JSON.stringify(issues));
    assert.ok(!issues.some(issue => issue.code === 'schema.missingReference'), JSON.stringify(issues));
  });
  test('still rejects duplicate IDs within one document', () => {
    const invalid = nested.replace('<final id="subFinal"/>', '<final id="subFinal"/><data id="GetEventData"/>');
    assert.ok(validateScxmlSource(invalid).some(issue => issue.code === 'schema.duplicateId'));
  });
  test('does not resolve parent transition targets against child IDs', () => {
    const invalid = nested.replace('target="s02"', 'target="subFinal"');
    assert.ok(validateScxmlSource(invalid).some(issue => issue.code === 'schema.missingReference'));
  });
});
