import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';
suite('W3C delayed #_parent send', () => {
  test('child termination cancels delayed parent delivery', () => {
    const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_child_delayed_send_cancel_pass_fail.scxml'), 'utf8');
    const sim = new ScxmlSimulator(xml);
    const start = sim.initialize();
    assert.ok(!start.snapshot.trace.some(t => t.event === 'childToParent' && t.kind === 'event'));
    assert.ok(!start.effects.some(e => e.kind === 'send' && e.event === 'childToParent'));
    const timeout = start.effects.find(e => e.kind === 'send' && e.event === 'timeout');
    assert.ok(timeout && timeout.kind === 'send');
    if (!timeout || timeout.kind !== 'send') return;
    const result = sim.deliverScheduled(timeout).snapshot;
    assert.deepStrictEqual(result.active, ['pass'], result.trace.map(t => t.message).join('\n'));
  });
});
