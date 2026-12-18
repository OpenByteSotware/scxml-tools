import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('Invalid send I/O processor type', () => {
  const xml=fs.readFileSync(path.resolve(__dirname,'../../src/test/fixtures/w3c_invalid_send_type_pass_fail.scxml'),'utf8');
  test('invalid type raises error.execution and abandons following send', () => {
    const result=new ScxmlSimulator(xml).initialize();
    assert.deepStrictEqual(result.snapshot.active,['pass'],result.snapshot.trace.map(x=>x.message).join('\n'));
    assert.strictEqual(result.snapshot.completed,true);
    assert.deepStrictEqual(result.snapshot.logs,['Outcome: "pass"']);
    assert.ok(result.snapshot.trace.some(x=>x.kind==='scheduled'&&x.event==='error.execution'));
    assert.ok(!result.snapshot.trace.some(x=>x.event==='error.communication'));
    assert.ok(!result.snapshot.trace.some(x=>x.event==='timeout'||x.event==='event1'));
    assert.strictEqual(result.effects.filter(x=>x.kind==='send').length,0);
  });
  test('typeexpr with unsupported processor follows same execution error path', () => {
    const changed=xml.replace('type="27"','typeexpr="\'27\'"');
    assert.deepStrictEqual(new ScxmlSimulator(changed).initialize().snapshot.active,['pass']);
  });
});
