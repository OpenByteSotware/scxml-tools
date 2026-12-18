import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('Invalid send target is an execution error', () => {
 const xml=fs.readFileSync(path.resolve(__dirname,'../../src/test/fixtures/w3c_invalid_send_target_pass_fail.scxml'),'utf8');
 test('relative unsupported target raises error.execution and reaches pass',()=>{
  const result=new ScxmlSimulator(xml).initialize();
  assert.deepStrictEqual(result.snapshot.active,['pass'],result.snapshot.trace.map(t=>t.message).join('\n'));
  assert.strictEqual(result.snapshot.completed,true);
  assert.ok(result.snapshot.trace.some(t=>t.kind==='scheduled'&&t.event==='error.execution'));
  assert.ok(!result.snapshot.trace.some(t=>t.event==='error.communication'));
  assert.ok(!result.effects.some(e=>e.kind==='send'&&e.event==='event2'));
 });
 test('absolute URI targets retain communication error classification',()=>{
  const changed=xml.replace('target="baz"','target="https://example.invalid/processor"').replace('event="error.execution"','event="error.communication"');
  const simulator=new ScxmlSimulator(changed);const first=simulator.initialize();
  const effect=first.effects.find(e=>e.kind==='send'&&e.event==='event2');
  assert.ok(effect&&effect.kind==='send');
  const result=simulator.deliverScheduled(effect);
  assert.deepStrictEqual(result.snapshot.active,['pass']);
 });
});
