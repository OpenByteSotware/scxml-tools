import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { pathToFileURL } from 'url';
import { ScxmlSimulator } from '../simulator';
import { addResourceAliases, findResource } from '../resourceUris';
suite('W3C Test552 external data source', () => {
  const directory = path.resolve(__dirname, '../../src/test/fixtures');
  const chart = fs.readFileSync(path.join(directory, 'w3c_test552_resource_pass_fail.scxml'), 'utf8');
  test('file-relative data source initializes ECMAScript value and reaches pass', () => {
    const resources = new Map<string,string>();
    const file = path.join(directory, 'test552.txt');
    addResourceAliases(resources, pathToFileURL(file).toString(), fs.readFileSync(file, 'utf8'));
    const result = new ScxmlSimulator(chart, {
      documentUri: pathToFileURL(path.join(directory, 'w3c_test552_resource_pass_fail.scxml')).toString(),
      resolveResource: uri => findResource(resources, uri)
    }).initialize().snapshot;
    assert.deepStrictEqual(result.active, ['pass'], result.trace.map(x => x.message).join('\n'));
    assert.strictEqual(result.dataModel.Var1, true);
  });
  test('missing external resource raises error.communication instead of inventing data', () => {
    const xml = chart.replace('<transition cond="Var1" target="pass"/>', '<transition event="error.communication" target="pass"/>');
    const result = new ScxmlSimulator(xml, {resolveResource: () => undefined}).initialize().snapshot;
    assert.deepStrictEqual(result.active, ['pass']);
    assert.ok(result.trace.some(x => x.event === 'error.communication'));
  });
});
