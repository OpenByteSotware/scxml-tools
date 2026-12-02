import * as assert from 'assert';
import { parseScxml } from '../scxml';

suite('Stage 125 history reachability regression', () => {
  test('targeting shallow history makes its owner and fallback configuration reachable', () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" initial="unvisited">
  <state id="unvisited"><transition target="shallowHistory"/></state>
  <state id="shallowOwner" initial="shallowA">
    <history id="shallowHistory" type="shallow"><transition target="shallowA"/></history>
    <state id="shallowA"><transition target="shallowB"/></state>
    <state id="shallowB"/>
  </state>
</scxml>`;
    const model = parseScxml(xml);
    for (const id of ['shallowOwner', 'shallowA', 'shallowB']) {
      assert.ok(!model.problems.some(item => item.code === 'behavior.unreachable' && item.message.includes(`State ${id} `)), JSON.stringify(model.problems));
    }
  });

  test('targeting deep history makes its owner and fallback descendant path reachable', () => {
    const xml = `<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" initial="outside">
      <state id="outside"><transition target="deepHistory"/></state>
      <state id="deepOwner" initial="other">
        <history id="deepHistory" type="deep"><transition target="leaf"/></history>
        <state id="other"/>
        <state id="branch" initial="leaf"><state id="leaf"/></state>
      </state>
    </scxml>`;
    const model = parseScxml(xml);
    for (const id of ['deepOwner', 'branch', 'leaf']) {
      assert.ok(!model.problems.some(item => item.code === 'behavior.unreachable' && item.message.includes(`State ${id} `)), JSON.stringify(model.problems));
    }
  });
});
