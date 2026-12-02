import * as assert from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { pathToFileURL } from 'url';
import { buildResourceMap, determineResourceRoot, RunnerOptions } from '../w3cRunner';
import { findResource } from '../resourceUris';

suite('Stage 75.1 W3C resource root',()=>{
  const options=(suite:string):RunnerOptions=>({suite,datamodel:'ecmascript',profile:'w3c-ecma',failFast:false,timeoutSteps:10000});
  test('keeps test selection in profile directory but indexes parent resources',()=>{
    const root=fs.mkdtempSync(path.join(os.tmpdir(),'scxml-stage75-'));
    try {
      const profile=path.join(root,'w3c-ecma');
      fs.mkdirSync(profile);
      const testFile=path.join(profile,'test216.txml.scxml');
      const child=path.join(root,'test216sub1.scxml');
      fs.writeFileSync(testFile,'<scxml/>');
      fs.writeFileSync(child,'<scxml id="child"/>');
      const resourceRoot=determineResourceRoot(testFile,options(profile));
      assert.strictEqual(resourceRoot,root);
      const resources=buildResourceMap(resourceRoot);
      assert.strictEqual(findResource(resources,pathToFileURL(child).toString()),'<scxml id="child"/>');
      assert.strictEqual(findResource(resources,'file:test216sub1.scxml'),'<scxml id="child"/>');
      assert.strictEqual(findResource(resources,'test216sub1.scxml'),'<scxml id="child"/>');
    } finally { fs.rmSync(root,{recursive:true,force:true}); }
  });

  test('explicit resource root overrides automatic profile parent',()=>{
    const root=fs.mkdtempSync(path.join(os.tmpdir(),'scxml-stage75-root-'));
    try {
      const profile=path.join(root,'profiles','w3c-ecma');
      const resources=path.join(root,'resources');
      fs.mkdirSync(profile,{recursive:true});
      fs.mkdirSync(resources);
      const testFile=path.join(profile,'test216.txml.scxml');
      fs.writeFileSync(testFile,'<scxml/>');
      assert.strictEqual(determineResourceRoot(testFile,{...options(profile),resourceRoot:resources}),resources);
    } finally { fs.rmSync(root,{recursive:true,force:true}); }
  });
});
