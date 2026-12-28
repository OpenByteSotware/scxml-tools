import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';
suite('W3C completed child delayed send', () => {
  test('terminated child does not expose pending delayed sends', () => {
    const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_child_delayed_send_cancel_pass_fail.scxml'), 'utf8');
    const sim = new ScxmlSimulator(xml);
    const first = sim.initialize();
    assert.ok(!first.effects.some(e => e.kind === 'send' && e.event === 'childToParent'), 'terminated child send leaked');
    const timeout = first.effects.find(e => e.kind === 'send' && e.event === 'timeout');
    assert.ok(timeout && timeout.kind === 'send');
    if (!timeout || timeout.kind !== 'send') return;
    const final = sim.deliverScheduled(timeout).snapshot;
    assert.deepStrictEqual(final.active, ['pass'], final.trace.map(t => t.message).join('\n'));
  });
});
