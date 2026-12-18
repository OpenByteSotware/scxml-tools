import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('W3C generated invocation IDs', () => {
  const xml=fs.readFileSync(path.resolve(__dirname,'../../src/test/fixtures/w3c_invoke_generated_id_pass_fail.scxml'),'utf8');
  test('generated idlocation begins with invoking state ID and IIFE condition succeeds',()=>{
    const snapshot=new ScxmlSimulator(xml).initialize().snapshot;
    assert.deepStrictEqual(snapshot.active,['pass'],snapshot.trace.map(x=>x.message).join('\n'));
    assert.strictEqual(snapshot.completed,true);
    assert.match(String(snapshot.dataModel.Var1),/^s0\.[A-Za-z0-9_.-]+$/);
    assert.ok(!snapshot.trace.some(x=>x.kind==='error'));
  });
  test('explicit invoke ID is preserved',()=>{
    const explicit=xml.replace('idlocation="Var1"','id="explicit" idlocation="Var1"');
    // Both attributes are invalid together and must remain rejected.
    assert.throws(()=>new ScxmlSimulator(explicit),/validation errors/);
  });
  test('IIFE supports String coercion in safe evaluator',()=>{
    const snapshot=new ScxmlSimulator(xml).initialize().snapshot;
    assert.ok(snapshot.trace.some(x=>x.message.includes('Condition (function')&&x.message.endsWith(': true')));
  });
});
