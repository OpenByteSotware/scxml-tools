import * as assert from 'assert';
import { addResourceAliases, findResource, normalizeResourceUri, resourceUriAliases } from '../resourceUris';

suite('Stage 75 Windows file URI resource resolution',()=>{
  test('normalizes drive case, slashes, and percent encoding consistently',()=>{
    const expected='file:///C:/projects/W3C%20tests/test216sub1.scxml';
    assert.strictEqual(normalizeResourceUri('file:///c:/projects/W3C%20tests/test216sub1.scxml'),expected);
    assert.strictEqual(normalizeResourceUri('/c:/projects/W3C%20tests/test216sub1.scxml'),expected);
    assert.strictEqual(normalizeResourceUri('c:\\projects\\W3C%20tests\\test216sub1.scxml'),expected);
    const aliases=resourceUriAliases(expected);
    assert.ok(aliases.includes('/C:/projects/W3C tests/test216sub1.scxml'));
    assert.ok(aliases.includes('C:/projects/W3C tests/test216sub1.scxml'));
  });

  test('preserves relative, file-relative, and absolute aliases',()=>{
    const resources=new Map<string,string>();
    const content='<scxml id="child"/>';
    addResourceAliases(resources,'file:///c:/suite/test216sub1.scxml',content);
    addResourceAliases(resources,'file:test216sub1.scxml',content);
    addResourceAliases(resources,'test216sub1.scxml',content);
    assert.strictEqual(findResource(resources,'file:///C:/suite/test216sub1.scxml'),content);
    assert.strictEqual(findResource(resources,'file:test216sub1.scxml'),content);
    assert.strictEqual(findResource(resources,'test216sub1.scxml'),content);
  });

  for (const kind of ['invoke','script','data']) {
    test(`uses the same alias lookup for ${kind} resources`,()=>{
      const resources=new Map<string,string>();
      addResourceAliases(resources,'file:///C:/suite/shared%20resource.txt',kind);
      assert.strictEqual(findResource(resources,'C:\\suite\\shared resource.txt'),kind);
    });
  }
});
