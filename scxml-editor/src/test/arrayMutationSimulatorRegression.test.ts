import * as assert from 'assert';
import { ScxmlSimulator } from '../simulator';

suite('ECMAScript array mutation simulator regression', () => {
  test('push/pop/unshift/shift return values and array mutations reach pass', () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="start">
  <datamodel><data id="a" expr="[2,4,6]"/><data id="result" expr="0"/></datamodel>
  <state id="start"><onentry><assign location="result" expr="a.push(8)"/></onentry><transition cond="result == 4" target="pushed"/><transition target="fail"/></state>
  <state id="pushed"><onentry><assign location="result" expr="a.pop()"/></onentry><transition cond="result == 8" target="popped"/><transition target="fail"/></state>
  <state id="popped"><onentry><assign location="result" expr="a.unshift(1)"/></onentry><transition cond="result == 4" target="unshifted"/><transition target="fail"/></state>
  <state id="unshifted"><onentry><assign location="result" expr="a.shift()"/></onentry><transition cond="result == 1" target="check"/><transition target="fail"/></state>
  <state id="check"><transition cond="a.length == 3 &amp;&amp; a[0] == 2 &amp;&amp; a[2] == 6" target="pass"/><transition target="fail"/></state>
  <final id="pass"/><final id="fail"/>
</scxml>
`;
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.strictEqual(snapshot.completed, true);
    assert.deepStrictEqual(snapshot.active, ['pass'], snapshot.trace.map(x => x.message).join('\n'));
    assert.strictEqual(snapshot.dataModel.result, 1);
    assert.deepStrictEqual(snapshot.dataModel.a, [2, 4, 6]);
    assert.ok(!snapshot.trace.some(x => x.kind === 'error'));
  });
});
