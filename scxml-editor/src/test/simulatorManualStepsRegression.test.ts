import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('Manual simulator steps', () => {
  const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/simulator_manual_steps_pass_fail.scxml'), 'utf8');
  test('pauses after initial state, internal event, delayed event and eventless transition', () => {
    const sim = new ScxmlSimulator(xml);
    let result = sim.initializeStepped();
    assert.deepStrictEqual(result.snapshot.active, ['start']);
    assert.strictEqual(sim.hasStepWork(), true);
    result = sim.nextStep();
    assert.deepStrictEqual(result.snapshot.active, ['middle']);
    const timer = result.effects.find((e: import('../simulator').SimulationEffect) => e.kind === 'send' && e.event === 'timer.go');
    assert.ok(timer && timer.kind === 'send');
    result = sim.nextStep();
    assert.deepStrictEqual(result.snapshot.active, ['middle']);
    assert.strictEqual(sim.hasStepWork(), false);
    result = sim.deliverScheduled(timer as Extract<typeof timer, {kind:'send'}>);
    assert.deepStrictEqual(result.snapshot.active, ['check']);
    assert.strictEqual(sim.hasStepWork(), true);
    result = sim.nextStep();
    assert.deepStrictEqual(result.snapshot.active, ['pass']);
    assert.strictEqual(result.snapshot.completed, true);
  });
  test('normal mode still runs all internal and eventless steps automatically', () => {
    const sim = new ScxmlSimulator(xml);
    const first = sim.initialize();
    assert.deepStrictEqual(first.snapshot.active, ['middle']);
    const timer = first.effects.find(e => e.kind === 'send');
    assert.ok(timer && timer.kind === 'send');
    assert.deepStrictEqual(sim.deliverScheduled(timer as Extract<typeof timer, {kind:'send'}>).snapshot.active, ['pass']);
  });
});
