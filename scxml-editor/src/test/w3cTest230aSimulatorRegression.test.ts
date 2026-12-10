import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('W3C Test230a autoforward event identity', () => {
  test('parent and child compare every forwarded event field and reach pass', () => {
    const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_test230a_pass_fail.scxml'), 'utf8');
    const sim = new ScxmlSimulator(xml);
    let result = sim.initialize();
    assert.deepStrictEqual(result.snapshot.active, ['pass'], result.snapshot.trace.map(x => x.message).join('\n'));
    const queue = [...result.effects.filter(e => e.kind === 'send')];
    let steps = 0;
    while (queue.length && !result.snapshot.completed && steps++ < 10) {
      queue.sort((a,b) => (a.kind === 'send' ? a.delayMs : 0) - (b.kind === 'send' ? b.delayMs : 0));
      const effect = queue.shift()!;
      if (effect.kind !== 'send') continue;
      result = sim.deliverScheduled(effect);
      for (const next of result.effects) if (next.kind === 'send') queue.push(next);
    }
    assert.deepStrictEqual(result.snapshot.active, ['pass'], result.snapshot.trace.map(x => x.message).join('\n'));
    assert.strictEqual(result.snapshot.dataModel.VarEvent, result.snapshot.dataModel.VarInvokeEvent);
    assert.ok(!result.snapshot.trace.some(x => x.kind === 'error'));
  });
});
