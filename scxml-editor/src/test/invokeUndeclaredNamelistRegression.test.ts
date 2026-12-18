import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('Invoke input bindings only declared child data', () => {
  const fixture = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_invoke_undeclared_namelist_pass_fail.scxml'), 'utf8');
  test('undeclared child Var2 stays unbound; success event reaches pass', () => {
    const result = new ScxmlSimulator(fixture).initialize();
    assert.deepStrictEqual(result.snapshot.active, ['pass'], result.snapshot.trace.map(x => x.message).join('\n'));
    assert.strictEqual(result.snapshot.completed, true);
    assert.strictEqual(result.snapshot.dataModel.Var2, 3);
    assert.ok(result.snapshot.trace.some(x => x.message.includes('Ignored invoke input Var2')) === false); // child trace is separate
    assert.ok(result.snapshot.trace.some(x => x.event === 'success'));
  });
  test('declared child data still receives namelist value', () => {
    const withDeclaration = fixture.replace('<state id="sub0">', '<datamodel><data id="Var2" expr="0"/></datamodel><state id="sub0">');
    const result = new ScxmlSimulator(withDeclaration).initialize();
    assert.deepStrictEqual(result.snapshot.active, ['fail']);
  });
});
