import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';

suite('Compact simulator panel layout', () => {
  test('keeps event controls and data model above the independently scrollable trace', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'extension.ts'), 'utf8');
    const panel = source.indexOf('id="simulator-panel"');
    const send = source.indexOf('id="simulator-send"', panel);
    const reset = source.indexOf('id="simulator-reset"', panel);
    const close = source.indexOf('id="simulator-close"', panel);
    const data = source.indexOf('id="simulator-data-section"', panel);
    const scroll = source.indexOf('id="simulator-scroll-content"', panel);
    const active = source.indexOf('id="simulator-active"', panel);
    const trace = source.indexOf('id="simulator-trace"', panel);
    assert.ok(panel >= 0 && send > panel && reset > send && close > reset);
    assert.ok(data > close && active > data && scroll > active && trace > scroll);
    assert.match(source, /\.simulator-panel\[hidden\]\{display:none\}/);
    assert.match(source, /\.simulator-panel\{[^}]*display:flex;flex-direction:column;overflow:hidden/);
    assert.match(source, /\.simulator-scroll-content\{[^}]*max-height:min\(150px,28vh\);overflow-y:auto/);
    assert.match(source, /\.simulator-data-section\{[^}]*overflow:visible/);
    assert.match(source, /\.simulator-trace\{[^}]*white-space:pre-wrap/);
  });
});
