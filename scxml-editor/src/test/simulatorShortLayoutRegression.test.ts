import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
suite('Short simulator layout regression', () => {
  test('uses outline-sized auto-height panel and forces controls below input', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'extension.ts'), 'utf8');
    assert.match(source, /width:min\(310px,calc\(100vw - 28px\)\);height:auto/);
    assert.match(source, /\.simulator-controls input\{[^}]*flex:0 0 100%;width:100%/);
    assert.match(source, /\.simulator-controls button\{flex:1 1 0/);
    assert.match(source, /\.simulator-scroll-content\{flex:0 1 auto;min-height:0;max-height:min\(150px,28vh\)/);
    assert.match(source, /\.simulator-data-section\{flex:0 1 auto;min-height:0;max-height:30vh;overflow-y:auto/);
  });
});
