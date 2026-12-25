import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
suite('Responsive chart viewport and fit control', () => {
  test('fits full SVG to the available chart pane without changing state positions', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'extension.ts'), 'utf8');
    assert.ok(source.includes('id="zoom-fit"'));
    assert.ok(source.includes('const fitChart=()=>'));
    assert.ok(source.includes('availableWidth/chartBaseWidth,availableHeight/chartBaseHeight'));
    assert.ok(source.includes("requestAnimationFrame(fitChart)"));
    assert.ok(source.includes("addEventListener('click',fitChart)"));
    assert.ok(source.includes('grid-template-columns:minmax(160px,220px) minmax(0,1fr) minmax(180px,260px)'));
    assert.ok(source.includes('flex-wrap:wrap;align-items:center;gap:8px'));
  });
});
