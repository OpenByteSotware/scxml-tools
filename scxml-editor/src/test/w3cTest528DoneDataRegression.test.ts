import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { validateScxmlSource } from '../scxml';
import { ScxmlSimulator } from '../simulator';

suite('W3C Test528 invalid donedata expression', () => {
  const xml = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_test528_pass_fail.scxml'), 'utf8');
  test('editor warns but does not block runtime evaluation', () => {
    const issues = validateScxmlSource(xml);
    const invalid = issues.find(issue => issue.message.includes('Invalid ECMAScript expr'));
    assert.ok(invalid, JSON.stringify(issues));
    assert.strictEqual(invalid!.severity, 'warning');
    assert.doesNotThrow(() => new ScxmlSimulator(xml));
  });
  test('error precedes done.state and done event has undefined data', () => {
    const snapshot = new ScxmlSimulator(xml).initialize().snapshot;
    assert.strictEqual(snapshot.completed, true);
    assert.deepStrictEqual(snapshot.active, ['pass'], snapshot.trace.map(x => x.message).join('\n'));
    const error = snapshot.trace.findIndex(x => x.kind === 'event' && x.event === 'error.execution');
    const done = snapshot.trace.findIndex(x => x.kind === 'event' && x.event === 'done.state.s0');
    assert.ok(error >= 0 && done > error, snapshot.trace.map(x => x.message).join('\n'));
    assert.ok(snapshot.trace.some(x => x.message.includes('Condition typeof _event.data === \'undefined\': true')));
    assert.deepStrictEqual(snapshot.logs, ['Outcome: "pass"']);
  });
});
