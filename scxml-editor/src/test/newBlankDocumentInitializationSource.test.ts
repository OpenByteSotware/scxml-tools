import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';

suite('New blank SCXML document initialization', () => {
  test('seeds a valid root before the graphical editor renders', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'extension.ts'), 'utf8');
    const resolve = source.indexOf('async resolveCustomTextEditor');
    const seed = source.indexOf('if (!document.getText().trim())', resolve);
    const render = source.indexOf('const update = () =>', resolve);
    assert.ok(seed > resolve, 'blank-document initialization is missing');
    assert.ok(seed < render, 'blank document must be initialized before the first render');
    assert.ok(source.includes('await applyDocumentText(document, emptyDocument());'));
    assert.ok(source.includes('<scxml xmlns=\"http://www.w3.org/2005/07/scxml\" version=\"1.0\">'));
  });

  test('does not replace non-blank malformed source', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'extension.ts'), 'utf8');
    assert.ok(source.includes('if (!document.getText().trim())'));
    assert.ok(!source.includes('if (!findRootElement(document.getText()))'));
  });
});
