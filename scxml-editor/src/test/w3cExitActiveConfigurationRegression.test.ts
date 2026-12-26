import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';
suite('W3C exit active configuration regression', () => {
  test('descendant is inactive when ancestor onexit evaluates In()', () => {
    const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_exit_active_configuration_pass_fail.scxml'), 'utf8');
    const simulator = new ScxmlSimulator(xml);
    const initial = simulator.initialize();
    assert.deepStrictEqual(initial.snapshot.active, ['s02'], initial.snapshot.trace.map(x => x.message).join('\n'));
    assert.ok(initial.snapshot.trace.some(x => x.message === "If condition In('s011'): false"));
    assert.ok(!initial.snapshot.trace.some(x => x.message === 'Raised internal event event1.'));
    const timer = initial.effects.find(e => e.kind === 'send' && e.event === 'timeout');
    assert.ok(timer && timer.kind === 'send');
    if (!timer || timer.kind !== 'send') return;
    const result = simulator.deliverScheduled(timer).snapshot;
    assert.strictEqual(result.completed, true);
    assert.deepStrictEqual(result.active, ['pass'], result.trace.map(x => x.message).join('\n'));
  });
});
