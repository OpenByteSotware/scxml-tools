import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('W3C send error sendid metadata', () => {
 const xml=fs.readFileSync(path.resolve(__dirname,'../../src/test/fixtures/w3c_send_error_sendid_pass_fail.scxml'),'utf8');
 test('invalid target preserves generated sendid in error.execution event',()=>{
  const snapshot=new ScxmlSimulator(xml).initialize().snapshot;
  assert.deepStrictEqual(snapshot.active,['pass'],snapshot.trace.map(x=>x.message).join('\n'));
  assert.strictEqual(snapshot.completed,true);
  assert.match(String(snapshot.dataModel.Var1),/^send-\d+$/);
  assert.strictEqual(snapshot.dataModel.Var2,snapshot.dataModel.Var1);
  assert.ok(snapshot.trace.some(x=>x.kind==='event'&&x.event==='error.execution'));
 });
 test('explicit send id is also attached to invalid-target error',()=>{
  const changed=xml.replace('idlocation="Var1"','id="explicitId"').replace('Var1===Var2',"Var2==='explicitId'");
  const snapshot=new ScxmlSimulator(changed).initialize().snapshot;
  assert.deepStrictEqual(snapshot.active,['pass']);
  assert.strictEqual(snapshot.dataModel.Var2,'explicitId');
 });
});
