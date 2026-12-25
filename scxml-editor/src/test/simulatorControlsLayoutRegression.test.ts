import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
suite('Simulator controls layout', () => {
  test('places full-width checkbox above a two-column button grid', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'extension.ts'), 'utf8');
    assert.match(source, /\.simulator-step-toggle\{[^}]*flex:0 0 100%/);
    assert.match(source, /\.simulator-action-buttons\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
    const checkbox = source.indexOf('id="simulator-show-steps"');
    const grid = source.indexOf('<div class="simulator-action-buttons">', checkbox);
    const next = source.indexOf('id="simulator-next-step"', grid);
    const send = source.indexOf('id="simulator-send"', next);
    const reset = source.indexOf('id="simulator-reset"', send);
    const close = source.indexOf('id="simulator-close"', reset);
    assert.ok(checkbox >= 0 && grid > checkbox && next > grid && send > next && reset > send && close > reset);
    assert.ok(source.includes("nextStepButton.disabled=!stepCheckbox.checked"));
  });
});
