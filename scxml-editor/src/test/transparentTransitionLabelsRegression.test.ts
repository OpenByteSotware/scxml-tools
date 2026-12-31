import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
suite('Transparent transition labels', () => {
  test('keeps event and guard labels clickable without visible boxes', () => {
    const source = fs.readFileSync(path.resolve(__dirname, '../../src/extension.ts'), 'utf8');
    assert.ok(source.includes('<rect class="transition-label-hit" rx="6"/>'));
    assert.ok(source.includes('.transition-label-hit{fill:transparent;stroke:none;pointer-events:all;cursor:pointer}'));
    assert.ok(source.includes('const guardedGap = 78;'));
    assert.ok(source.includes('const hit=group.querySelector(\'.transition-label-hit\')'));
  });
});
