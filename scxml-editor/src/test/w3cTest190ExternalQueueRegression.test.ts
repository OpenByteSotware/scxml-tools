import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { ScxmlSimulator } from '../simulator';

suite('W3C Test190 self-session send external queue', () => {
  const fixture=fs.readFileSync(path.resolve(__dirname,'../../src/test/fixtures/w3c_test190_pass_fail.scxml'),'utf8');
  test('internal raise precedes earlier external send, then external send reaches pass',()=>{
    const sim=new ScxmlSimulator(fixture);
    const first=sim.initialize();
    assert.deepStrictEqual(first.snapshot.active,['s1']);
    const sends=first.effects.filter(e=>e.kind==='send');
    assert.deepStrictEqual(sends.map(e=>e.kind==='send'?e.event:''),['event2','timeout']);
    const event2=sends[0];assert.ok(event2.kind==='send');
    assert.strictEqual(event2.delayMs,0);
    assert.strictEqual(event2.target,`#_scxml_${sim.getSessionId()}`);
    const result=sim.deliverScheduled(event2);
    assert.deepStrictEqual(result.snapshot.active,['pass'],result.snapshot.trace.map(t=>t.message).join('\n'));
    assert.strictEqual(result.snapshot.completed,true);
    assert.deepStrictEqual(result.snapshot.logs,['Outcome: "pass"']);
  });
  test('explicit internal send still drains within the same macrostep',()=>{
    const internal=fixture.replace('targetexpr="Var1"','target="#_internal"');
    const result=new ScxmlSimulator(internal).initialize();
    assert.deepStrictEqual(result.snapshot.active,['fail']);
    assert.ok(!result.effects.some(e=>e.kind==='send'&&e.event==='event2'));
  });
});
