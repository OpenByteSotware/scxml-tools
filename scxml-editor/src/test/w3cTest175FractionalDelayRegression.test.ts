import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';
import { validateScxmlSource } from '../scxml';

suite('W3C Test175 fractional delayexpr and runtime value', () => {
 const xml=fs.readFileSync(path.resolve(__dirname,'../../src/test/fixtures/w3c_test175_pass_fail.scxml'),'utf8');
 test('uses current Var1=1s and parses .5s as 500ms',()=>{
  const sim=new ScxmlSimulator(xml);const first=sim.initialize();
  assert.deepStrictEqual(first.snapshot.active,['s0']);
  assert.strictEqual(first.snapshot.dataModel.Var1,'1s');
  const sends=first.effects.filter(e=>e.kind==='send');
  assert.deepStrictEqual(sends.map(e=>e.kind==='send'?[e.event,e.delayMs]:[]),[['event2',1000],['event1',500]]);
  const event1=sends[1],event2=sends[0];
  if(event1.kind!=='send'||event2.kind!=='send')throw new Error('Expected scheduled sends');
  assert.deepStrictEqual(sim.deliverScheduled(event1).snapshot.active,['s1']);
  const final=sim.deliverScheduled(event2).snapshot;
  assert.deepStrictEqual(final.active,['pass'],final.trace.map(x=>x.message).join('\n'));
  assert.strictEqual(final.completed,true);
 });
 test('literal fractional delay passes validation and schedules 500ms',()=>{
  const changed=xml.replace('delayexpr="\'.5s\'"','delay=".5s"');
  assert.ok(!validateScxmlSource(changed).some(p=>p.code==='schema.delay'));
  const effects=new ScxmlSimulator(changed).initialize().effects;
  assert.ok(effects.some(e=>e.kind==='send'&&e.event==='event1'&&e.delayMs===500));
 });
});
