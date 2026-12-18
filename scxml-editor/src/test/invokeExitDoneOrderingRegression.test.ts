import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('Invoked final onexit notification precedes done.invoke', () => {
  const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/invoke_exit_done_order_pass_fail.scxml'), 'utf8');
  test('completion survives owner exit and timeout reaches pass', () => {
    const simulator = new ScxmlSimulator(xml);
    const initial = simulator.initialize();
    assert.deepStrictEqual(initial.snapshot.active, ['s2'], initial.snapshot.trace.map(x => x.message).join('\n'));
    const events = initial.snapshot.trace.filter(x => x.kind === 'event').map(x => x.event);
    assert.deepStrictEqual(events.slice(0, 2), ['childToParent', 'done.invoke.s0.1']);
    const timeout = initial.effects.find(x => x.kind === 'send' && x.event === 'timeout');
    assert.ok(timeout && timeout.kind === 'send');
    const result = simulator.deliverScheduled(timeout);
    assert.deepStrictEqual(result.snapshot.active, ['pass'], result.snapshot.trace.map(x => x.message).join('\n'));
    assert.strictEqual(result.snapshot.completed, true);
    assert.deepStrictEqual(result.snapshot.logs, ['Outcome: "pass"']);
  });
});
