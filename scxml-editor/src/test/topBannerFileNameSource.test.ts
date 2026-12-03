import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';

suite('Top banner file-name layout regression', () => {
  test('shows only the SCXML document name before toolbar buttons', () => {
    const source = fs.readFileSync(path.resolve(__dirname, '..', 'extension.js'), 'utf8');
    assert.ok(source.includes('<div class=\"bar\"><strong>${escapeHtml(model.name || \'SCXML State Chart\')}</strong>${parentUri ?'));
    assert.ok(!source.includes('<span>${escapeHtml(fileName)}</span>'));
  });
});
