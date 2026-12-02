import * as assert from 'assert';
import { parseScxml } from '../scxml';
import { ScxmlSimulator } from '../simulator';
import * as fs from 'fs';
import * as path from 'path';

suite('Stage 124 W3C transition-domain conformance', () => {
  test('treats atomic/non-descendant type=internal transitions as external', () => {
    const xml = fs.readFileSync(path.resolve(__dirname, '../../../stage124_w3c_transition_domains.scxml'), 'utf8');
    const model = parseScxml(xml);
    assert.ok(!model.problems.some(item => item.severity === 'error'), JSON.stringify(model.problems));
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.strictEqual(snapshot.completed, true);
    assert.deepStrictEqual(snapshot.active, ['pass']);
    assert.strictEqual(snapshot.dataModel.rootEntries, 1);
    assert.strictEqual(snapshot.dataModel.rootExits, 0);
    assert.strictEqual(snapshot.dataModel.compoundEntries, 2);
    assert.strictEqual(snapshot.dataModel.compoundExits, 2);
    assert.strictEqual(snapshot.dataModel.leafEntries, 3);
    assert.strictEqual(snapshot.dataModel.leafExits, 2);
  });
});
