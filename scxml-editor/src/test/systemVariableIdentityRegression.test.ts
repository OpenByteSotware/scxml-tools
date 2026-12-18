import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('System variable read-only identity conformance', () => {
  const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/scxml_system_variables_pass_fail.scxml'), 'utf8');
  test('read-only assignments do not change values or object identity', () => {
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.deepStrictEqual(snapshot.active, ['pass'], snapshot.trace.map(x => x.message).join('\n'));
    assert.strictEqual(snapshot.completed, true);
    assert.strictEqual(snapshot.dataModel.Var3, 'machineName');
    assert.strictEqual(snapshot.dataModel.Var1, snapshot.dataModel.Var1);
    assert.deepStrictEqual(snapshot.logs, ['Outcome: "pass"']);
    for (const name of ['_sessionid', '_event', '_name', '_ioprocessors']) {
      assert.ok(snapshot.trace.some(x => x.kind === 'error' && x.message.includes(`System variable ${name} is read-only`)), name);
    }
    for (const guard of ['Var1==_sessionid', 'Var2==_event', 'Var3==_name', 'Var4==_ioprocessors']) {
      assert.ok(snapshot.trace.some(x => x.message === `Condition ${guard}: true`), guard);
    }
  });
});
