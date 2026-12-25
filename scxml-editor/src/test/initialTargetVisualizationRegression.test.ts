import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { parseScxml } from '../scxml';
import { ScxmlSimulator } from '../simulator';
import { updateState, updateExplicitInitial } from '../editorEdits';

suite('Nested multi-target initial visualization regression', () => {
  const fixture = fs.readFileSync(path.resolve(__dirname, '../../src/test/fixtures/w3c_descendant_initial_pass_fail.scxml'), 'utf8');
  test('attribute and explicit forms preserve both nested parallel targets', () => {
    const model = parseScxml(fixture);
    assert.strictEqual(model.states.find(s => s.id === 's1')?.initial, 's11p112 s11p122');
    assert.strictEqual(model.states.find(s => s.id === 's2')?.initial, 's21p112 s21p122');
    const source = fs.readFileSync(path.join(__dirname, '..', 'extension.ts'), 'utf8');
    assert.ok(source.includes("initialTargets(state.initial).forEach(id => addInitialPseudoState(state.id, id, true))"));
    assert.ok(source.includes('Initial targets (space-separated descendant IDs)'));
    assert.ok(source.includes('Initial target ${targetId} declared by ${scopeId}'));
  });
  test('editing a sibling initial does not erase other target references', () => {
    const changed = updateState(fixture, {oldId:'s11p112', id:'s11p112', kind:'state', initial:false});
    assert.match(changed, /initial="s11p112 s11p122"/);
    const updated = updateExplicitInitial(fixture, {scopeId:'s2', target:'s21p112 s21p122', explicit:true});
    assert.match(updated, /target="s21p112 s21p122"/);
  });
  test('simulator reaches pass with initial target-set trace', () => {
    const snapshot = new ScxmlSimulator(fixture).initialize().snapshot;
    assert.deepStrictEqual(snapshot.active, ['pass']);
    assert.ok(snapshot.trace.some(t => t.message.includes('Initial target set for s1: s11p112, s11p122')));
    assert.ok(snapshot.trace.some(t => t.message.includes('Initial target set for s2: s21p112, s21p122')));
  });
});
