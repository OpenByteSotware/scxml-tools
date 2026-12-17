import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { validateScxmlSource } from '../scxml';
import { ScxmlSimulator } from '../simulator';

suite('Dynamic XML assignment and invocation', () => {
  const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/dynamic_xml_invoke_pass_fail.scxml'), 'utf8');
  test('nested XML payload is not validated as an outer state', () => {
    const errors = validateScxmlSource(xml).filter(p => p.severity === 'error');
    assert.deepStrictEqual(errors, []);
  });
  test('evaluates content expression after onentry and reaches pass', () => {
    const result = new ScxmlSimulator(xml).initialize();
    assert.deepStrictEqual(result.snapshot.active, ['pass'], result.snapshot.trace.map(x => x.message).join('\n'));
    assert.strictEqual(result.snapshot.completed, true);
    assert.ok(String(result.snapshot.dataModel.Var1).includes('<final/>'));
    assert.ok(result.snapshot.trace.some(x => x.event?.startsWith('done.invoke.')));
    assert.ok(!result.snapshot.trace.some(x => x.kind === 'error'));
    assert.ok(result.effects.some(x => x.kind === 'cancel'));
  });
});
