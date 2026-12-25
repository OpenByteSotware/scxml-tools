import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator, SimulationEffect } from '../simulator';

suite('Explicit versus generated send ID event metadata', () => {
  const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_explicit_and_implicit_sendid_pass_fail.scxml'), 'utf8');
  test('explicit sendid survives scheduled delivery; implicit sendid stays undefined', () => {
    const sim = new ScxmlSimulator(xml);
    let result = sim.initialize();
    assert.deepStrictEqual(result.snapshot.active, ['s0']);
    const queue: Array<Extract<SimulationEffect, {kind:'send'}>> = [];
    const add = (effects: SimulationEffect[]) => effects.forEach(e => { if(e.kind === 'send') queue.push(e); });
    add(result.effects);
    const first = queue.find(e => e.event === 's0Event');
    assert.ok(first && first.sendid === 'send1');
    result = sim.deliverScheduled(first!);
    assert.deepStrictEqual(result.snapshot.active, ['s2'], result.snapshot.trace.map(t => t.message).join('\n'));
    assert.strictEqual(result.snapshot.dataModel.Var1, 'send1');
    add(result.effects);
    const second = queue.find(e => e.event === 's0Event2');
    assert.ok(second && second.sendid === undefined);
    result = sim.deliverScheduled(second!);
    assert.deepStrictEqual(result.snapshot.active, ['pass'], result.snapshot.trace.map(t => t.message).join('\n'));
    assert.strictEqual(result.snapshot.dataModel.Var2, undefined);
    assert.strictEqual(result.snapshot.completed, true);
  });
  test('explicit internal send also exposes sendid', () => {
    const chart = `<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="start"><state id="start"><onentry><send id="known" event="go" target="#_internal"/></onentry><transition event="go" cond="_event.sendid === 'known'" target="pass"/><transition event="*" target="fail"/></state><final id="pass"/><final id="fail"/></scxml>`;
    assert.deepStrictEqual(new ScxmlSimulator(chart).initialize().snapshot.active, ['pass']);
  });
});
