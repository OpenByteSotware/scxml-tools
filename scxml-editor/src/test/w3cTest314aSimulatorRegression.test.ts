import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { validateScxmlSource } from '../scxml';
import { ScxmlSimulator } from '../simulator';

suite('W3C Test314a deferred invalid expression', () => {
  const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_test314a_pass_fail.scxml'), 'utf8');
  test('accepts .* as an event descriptor and warns about runtime-invalid assign', () => {
    const issues = validateScxmlSource(xml);
    assert.ok(!issues.some(issue => issue.code === 'semantic.eventDescriptor'), JSON.stringify(issues));
    const invalid = issues.find(issue => issue.code === 'datamodel.ecmascript.expression');
    assert.ok(invalid);
    assert.strictEqual(invalid!.severity, 'warning');
  });
  test('reaches s03 before error.execution and abandons raise foo', () => {
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.deepStrictEqual(snapshot.active, ['pass'], snapshot.trace.map(item => item.message).join('\n'));
    assert.strictEqual(snapshot.completed, true);
    assert.strictEqual(snapshot.dataModel.Var1, 1);
    assert.deepStrictEqual(snapshot.logs, ['Outcome: "pass"']);
    const entry = snapshot.trace.findIndex(item => item.message.includes('s02 transition 1'));
    const failure = snapshot.trace.findIndex(item => item.kind === 'error' && item.event === 'error.execution');
    assert.ok(entry >= 0 && failure > entry, snapshot.trace.map(item => item.message).join('\n'));
    assert.ok(!snapshot.trace.some(item => item.message === 'Raised internal event foo.'));
  });
  test('.* catches an arbitrary event if the error handler is not selected', () => {
    const changed = xml.replace('<assign expr="return" location="Var1"/><raise event="foo"/>', '');
    const sim = new ScxmlSimulator(changed);
    assert.deepStrictEqual(sim.initialize().snapshot.active, ['s03']);
    assert.deepStrictEqual(sim.dispatch('other.event').snapshot.active, ['fail']);
  });
});
