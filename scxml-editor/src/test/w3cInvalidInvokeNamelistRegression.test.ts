import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { validateScxmlSource } from '../scxml';
import { ScxmlSimulator } from '../simulator';
suite('W3C invalid invoke namelist runtime failure', () => {
  const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_invalid_invoke_namelist_pass_fail.scxml'), 'utf8');
  test('invalid namelist is not a static validation error', () => {
    assert.ok(!validateScxmlSource(xml).some(p => p.severity === 'error' && p.code === 'schema.namelist'));
  });
  test('failed invoke never completes; timer reaches pass', () => {
    const sim = new ScxmlSimulator(xml);
    const first = sim.initialize();
    assert.deepStrictEqual(first.snapshot.active, ['s0']);
    assert.ok(first.snapshot.trace.some(t => t.event === 'error.execution'));
    assert.ok(!first.snapshot.trace.some(t => t.event?.startsWith('done.invoke.')));
    const timer = first.effects.find(e => e.kind === 'send' && e.event === 'timer');
    assert.ok(timer && timer.kind === 'send');
    if (!timer || timer.kind !== 'send') return;
    const last = sim.deliverScheduled(timer).snapshot;
    assert.deepStrictEqual(last.active, ['pass'], last.trace.map(t => t.message).join('\n'));
    assert.strictEqual(last.completed, true);
  });
});
