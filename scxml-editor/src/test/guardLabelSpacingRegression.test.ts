import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
suite('Guarded transition diagram spacing', () => {
  test('guarded states reserve extra height and inter-state label space', () => {
    const source = fs.readFileSync(path.resolve(__dirname, '../../src/extension.ts'), 'utf8');
    assert.ok(source.includes('const guardedGap = 78;'));
    assert.ok(source.includes('hasGuard(state) ? boxHeight + 26 : boxHeight'));
    assert.ok(source.includes('index < state.children.length - 1 ? gapAfter(child) : 0'));
    assert.ok(source.includes('cy += size.height + gapAfter(child)'));
    assert.ok(source.includes('.transition-label-hit{fill:transparent;stroke:none;pointer-events:all;cursor:pointer}'));
  });
});
