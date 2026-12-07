import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { suite, test } from 'mocha';

suite('Simulator event suggestions', () => {
  test('uses machine event catalog for autocomplete and dropdown while retaining free text', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'extension.ts'), 'utf8');
    assert.ok(source.includes('const simulatorEvents = eventCatalog.filter'));
    assert.ok(source.includes('list="simulator-event-suggestions"'));
    assert.ok(source.includes('id="simulator-event-select"'));
    assert.ok(source.includes("simulatorEvent.value=simulatorEventSelect.value"));
    assert.ok(source.includes("event !== '*' && !event.endsWith('.*')"));
  });
});
