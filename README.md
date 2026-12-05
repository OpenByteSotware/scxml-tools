# SCXML State Chart Editor
# The SCXML State chart editor and Simulator
This project aims for W3C SCXML manditory conformance.  Providing an easy way to develop state charts.  Code generation coming soon.

# Simulate and move state
![ESCXML Simulator move](scxml-editor/docs/images/Simulate_and_move.gif)

# Zoom in and out
![ESCXML Simulator zoom](scxml-editor/docs/images/zoom_in_zoom_out.gif)

# State Selection in outline
![ESCXML Simulator state_select](scxml-editor/docs/images/state_select_outline.gif)

# State Parent and Child Sub state machine
## Double click to go into sub state machine
![ESCXML Simulator parent_child](scxml-editor/docs/images/parent_child.gif)

# Show errors and warnings
![ESCXML Simulator warning_error](scxml-editor/docs/images/warning_error_view.gif)

# Make a state parallel
![ESCXML Simulator state_parallel](scxml-editor/docs/images/make_parallel.gif)

# History state
![ESCXML Simulator history_shallow](scxml-editor/docs/images/history_shallow.gif)

# New State Machine from scratch
![ESCXML Simulator new_state_machine](scxml-editor/docs/images/new_scxml_file.gif)

# Moving state inside another state
![ESCXML Simulator new_parent_state](scxml-editor/docs/images/changing_parent_state.gif)

## Run

```bash
npm install
npm run compile
```

Open this folder in VS Code, press **F5**, open `samples/door.scxml`, and run **SCXML: Open State Chart Diagram** from the Command Palette.

## Current limitation

May find some bugs when designing a state chart, but can make a Pull Request for changes.  Or a pull request for what is needed.  Provide a SCXML file that fails but should pass.

## Interactive layout

Drag any state in the diagram to reposition it. Transition paths update while dragging. The layout is saved in VS Code workspace storage and does not modify the SCXML document. Use **Reset Layout** to return to automatic placement.

## Property editing and history

Select a state in the diagram to edit its ID, kind, initial-state status, and existing transitions. State renames update `initial` and `target` references. Each Apply operation uses a VS Code WorkspaceEdit, so the toolbar Undo and Redo buttons and the normal VS Code undo/redo commands restore document changes.

## Creating and deleting chart elements

Use **Add State** to create a top-level state. Select a state to add, edit, or delete its transitions, or to delete the state. Deleting a state removes matching targets from remaining transitions. All create/delete operations use VS Code document edits and participate in undo/redo.

## Context menus and new SCXML files

- Right-click empty diagram space to create a state at that position.
- Right-click a state to edit its properties, add a transition, or delete it.
- Right-click a transition line to select its properties or delete it.
- Run **SCXML: New Empty State Chart** to create a valid empty `.scxml` file. The `.scxml` file association now opens the graphical editor by default, while **Show XML Source** opens the editable XML text.



## W3C SCXML conformance harness (Stage 70)

Point the runner at a checked-out W3C test-suite directory or manifest. The suite itself is intentionally not bundled.

```bash
npm run test:w3c -- --suite /path/to/w3c-suite --datamodel ecmascript
npm run test:w3c -- --suite /path/to/w3c-suite --test 403 --fail-fast
npm run test:w3c -- --suite /path/to/w3c-suite --range 400-450 --output w3c-results/range.json
```

`W3C_SCXML_TESTS` can supply the suite path when `--suite` is omitted. Results are printed live and written as JSON. Exit status is `0` when no tests fail or encounter harness errors, `1` for conformance failures, and `2` for harness setup errors.

