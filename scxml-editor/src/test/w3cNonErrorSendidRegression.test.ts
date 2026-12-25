import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('W3C successful send event has no sendid', () => {
  const fixture = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_non_error_sendid_pass_fail.scxml'), 'utf8');
  test('original scenario reaches pass after external self-send', () => {
    const sim = new ScxmlSimulator(fixture);
    const first = sim.initialize();
    assert.deepStrictEqual(first.snapshot.active, ['s0']);
    const send = first.effects.find(effect => effect.kind === 'send' && effect.event === 'foo');
    assert.ok(send && send.kind === 'send');
    if (!send || send.kind !== 'send') return;
    const result = sim.deliverScheduled(send);
    assert.deepStrictEqual(result.snapshot.active, ['pass'], result.snapshot.trace.map(item => item.message).join('\n'));
    assert.strictEqual(result.snapshot.completed, true);
    assert.deepStrictEqual(result.snapshot.logs, ['Outcome: "pass"']);
  });
  test('explicit send ID is exposed on successful event metadata', () => {
    const xml = fixture.replace('<send event="foo"/>', '<send id="known" event="foo"/>').replace("typeof _event.sendid === 'undefined'", "_event.sendid === 'known'");
    const sim = new ScxmlSimulator(xml);
    const first = sim.initialize();
    const send = first.effects.find(effect => effect.kind === 'send');
    assert.ok(send && send.kind === 'send' && send.id === 'known');
    if (!send || send.kind !== 'send') return;
    assert.deepStrictEqual(sim.deliverScheduled(send).snapshot.active, ['pass']);
  });
  test('send-generated platform error still includes sendid', () => {
    const xml = `<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="s"><datamodel><data id="seen"/></datamodel><state id="s"><onentry><send id="badId" event="foo" target="baz"/></onentry><transition event="error.execution" target="pass"><assign location="seen" expr="_event.sendid"/></transition></state><final id="pass"/></scxml>`;
    const result = new ScxmlSimulator(xml).initialize().snapshot;
    assert.deepStrictEqual(result.active, ['pass']);
    assert.strictEqual(result.dataModel.seen, 'badId');
  });
});
