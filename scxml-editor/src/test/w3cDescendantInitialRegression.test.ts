import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { validateScxmlSource } from '../scxml';
import { ScxmlSimulator } from '../simulator';
const fixture=fs.readFileSync(path.resolve(__dirname,'../../src/test/fixtures/w3c_descendant_initial_pass_fail.scxml'),'utf8');
suite('W3C descendant multi-target initial configurations',()=>{
 test('validates descendant attribute and explicit initial targets',()=>{
  const errors=validateScxmlSource(fixture).filter(p=>p.severity==='error');
  assert.deepStrictEqual(errors,[],JSON.stringify(errors));
 });
 test('rejects an initial target outside its owning scope',()=>{
  const invalid=fixture.replace('initial="s11p112 s11p122"','initial="s21p112"');
  assert.ok(validateScxmlSource(invalid).some(p=>p.code==='schema.referenceScope'));
 });
 test('enters both parallel regions, then defaults to first nested child and reaches pass',()=>{
  const result=new ScxmlSimulator(fixture).initialize().snapshot;
  assert.deepStrictEqual(result.active,['pass'],result.trace.map(t=>t.message).join('\n'));
  assert.strictEqual(result.completed,true);
  assert.deepStrictEqual(result.logs,['Outcome: "pass"']);
 });
});
