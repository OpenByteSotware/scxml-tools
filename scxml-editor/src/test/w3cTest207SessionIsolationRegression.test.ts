import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator, SimulationEffect } from '../simulator';

suite('W3C Test207 cross-session cancellation', () => {
  test('parent cannot cancel child send ID and child notification reaches parent', () => {
    const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_test207_pass_fail.scxml'), 'utf8');
    const simulator = new ScxmlSimulator(xml);
    let result = simulator.initialize();
    assert.deepStrictEqual(result.snapshot.active, ['s02']);
    const sends = result.effects.filter((e): e is Extract<SimulationEffect, {kind:'send'}> => e.kind === 'send');
    const event1 = sends.find(e => e.id === 'foo');
    assert.ok(event1, 'child must schedule foo');
    assert.notStrictEqual(event1!.sourceSessionId, simulator.getSessionId());
    assert.ok(!result.effects.some(e => e.kind === 'cancel' && e.id === 'foo'), 'parent cancellation must not cancel child foo');
    result = simulator.deliverScheduled(event1!);
    assert.deepStrictEqual(result.snapshot.active, ['pass'], result.snapshot.trace.map(e => e.message).join('\n'));
    assert.strictEqual(result.snapshot.completed, true);
    assert.deepStrictEqual(result.snapshot.logs, ['Outcome: "pass"']);
  });
});
