import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
suite('Pinned simulator controls and status', () => {
  test('only execution trace is inside scroll area', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'extension.ts'), 'utf8');
    const panel = source.indexOf('id="simulator-panel"');
    const controls = source.indexOf('id="simulator-event"', panel);
    const data = source.indexOf('id="simulator-data-section"', panel);
    const active = source.indexOf('id="simulator-active"', panel);
    const scroll = source.indexOf('id="simulator-scroll-content"', panel);
    const trace = source.indexOf('id="simulator-trace"', panel);
    assert.ok(panel >= 0 && controls > panel && data > controls && active > data && scroll > active && trace > scroll);
    assert.match(source, /width:min\(310px,calc\(100vw - 28px\)\)/);
    assert.match(source, /\.simulator-status\{flex:0 0 auto/);
    assert.match(source, /\.simulator-scroll-content\{flex:0 1 auto/);
  });
});
