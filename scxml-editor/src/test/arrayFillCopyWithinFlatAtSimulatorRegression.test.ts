import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('ECMAScript array fill/copyWithin/flat/at simulator regression', () => {
  test('array operations reach explicit pass final', () => {
    const xml = fs.readFileSync(path.join(__dirname, '../../src/test/fixtures/array_fill_copywithin_flat_at_pass_fail.scxml'), 'utf8');
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.strictEqual(snapshot.completed, true);
    assert.deepStrictEqual(snapshot.active, ['pass'], snapshot.trace.map(x => x.message).join('\n'));
    assert.deepStrictEqual(snapshot.dataModel.a, [1, 1, 9, 4]);
    assert.deepStrictEqual(snapshot.dataModel.b, [1, 2, 3, 4]);
    assert.ok(!snapshot.trace.some(x => x.kind === 'error'));
  });
});
