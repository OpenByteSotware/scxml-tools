import * as assert from 'assert';
import { ScxmlSimulator } from '../simulator';

suite('Stage 76 runtime srcexpr invocation', () => {
  const child = '<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" initial="done"><final id="done"/></scxml>';
  const parent = `<scxml xmlns="http://www.w3.org/2005/07/scxml" version="1.0" datamodel="ecmascript" initial="s0">
    <datamodel><data id="Var1" expr="'foo'"/></datamodel>
    <state id="s0"><onentry><send event="timeout" delay="5s"/><assign location="Var1" expr="'file:test216sub1.scxml'"/></onentry>
    <invoke srcexpr="Var1" type="http://www.w3.org/TR/scxml"/>
    <transition event="done.invoke" target="pass"/><transition event="*" target="fail"/></state>
    <final id="pass"/><final id="fail"/></scxml>`;
  test('resolves runtime file-relative URI after onentry assignment', () => {
    const seen:string[]=[];
    const result=new ScxmlSimulator(parent,{documentUri:'file:///suite/test216.scxml',resolveResource:(uri,kind)=>{
      seen.push(uri);return kind==='invoke'&&uri==='file:///suite/test216sub1.scxml'?child:undefined;
    }}).initialize();
    assert.deepStrictEqual(result.snapshot.active,['pass'],result.snapshot.trace.map(t=>t.message).join('\n'));
    assert.strictEqual(result.snapshot.completed,true);
    assert.deepStrictEqual(seen,['file:///suite/test216sub1.scxml']);
    assert.strictEqual(result.snapshot.dataModel.Var1,'file:test216sub1.scxml');
    assert.ok(!result.snapshot.trace.some(t=>t.kind==='error'));
  });
  test('unresolved runtime source still fails through error.communication', () => {
    const result=new ScxmlSimulator(parent,{resolveResource:()=>undefined}).initialize();
    assert.deepStrictEqual(result.snapshot.active,['fail']);
    assert.ok(result.snapshot.trace.some(t=>t.event==='error.communication'));
  });
});
