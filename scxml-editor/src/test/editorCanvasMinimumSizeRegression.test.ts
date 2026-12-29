import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
suite('Editor canvas minimum dimensions', () => {
  test('small charts retain drag room beyond the last state', () => {
    const source = fs.readFileSync(path.resolve(__dirname, '../../src/extension.ts'), 'utf8');
    assert.ok(source.includes('const maxX = Math.max(1800, width,'));
    assert.ok(source.includes('const maxY = Math.max(1200,'));
    assert.ok(source.includes('height + 280'));
  });
});
