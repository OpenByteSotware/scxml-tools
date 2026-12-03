# SCXML State Chart Editor

# Simulate and move state
![ESCXML Simulator move](docs/images/Simulate_and_move.gif)

# Zoom in and out
![ESCXML Simulator zoom](docs/images/zoom_in_zoom_out.gif)

# State Selection in outline
![ESCXML Simulator state_select](docs/images/state_select_outline.gif)

Initial VS Code extension milestone:

- Registers `.scxml` as an SCXML language.
- Validates XML, duplicate state IDs, initial states, and transition targets.
- Opens a read-only state-chart diagram through **SCXML: Open State Chart Diagram**.
- Creates a starter chart through **SCXML: Create State Chart**.

## Run

```bash
npm install
npm run compile
```

Open this folder in VS Code, press **F5**, open `samples/door.scxml`, and run **SCXML: Open State Chart Diagram** from the Command Palette.

## Current limitation

The first milestone intentionally keeps the XML text as the source of truth and the diagram read-only. Diagram editing, nested-state layout, undo/redo edits, completion, go-to-target, and formatting are planned next.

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

### Add State dialog fix

The Add State toolbar and empty-space context action now use an in-webview modal form rather than browser `prompt()`. VS Code webviews do not reliably support blocking prompt dialogs. The form validates the ID, supports all state kinds and the initial-state option, and displays host-side edit errors.

### Drag-to-create transitions

Each state has a connector handle on its right edge. Drag the handle onto another state to open the Add Transition dialog with source and target preselected. The state context-menu **Add transition** action opens the same dialog. Event and condition are optional; one or more valid target state IDs are required. Applying the dialog edits the SCXML document through WorkspaceEdit, so undo and redo remain supported.

#### Transition drop detection fix

Transition drops are now resolved in SVG chart coordinates against each state's saved bounding box. This avoids pointer-capture behavior where DOM hit testing could continue to report the source connector instead of the state under the pointer. The destination state highlights while dragging, and releasing anywhere inside its state rectangle opens the transition dialog.

##### First transition dialog race fix

The connector pointer-up can generate a synthetic state click immediately afterward. That click previously sent `selectState` to the extension host, which rebuilt the webview and closed the newly opened transition dialog. Connector completion now stops propagation and suppresses that one synthetic click before opening the dialog.

###### Transition target parsing fix

The transition dialog now preserves the whitespace regular expression inside the generated webview script. Previously, the outer TypeScript template consumed the backslash, turning `\s+` into `s+`; a target such as `state2` was therefore split into an empty value and `tate2`. Targets are now normalized, empty entries are removed, and valid IDs are written back with single-space separators.

## Stage 1: compound states and substates

A normal state can now be expanded into a compound state by adding nested substates. Select or right-click a state and choose **Add substate**. The child can be marked initial, which writes the parent's `initial` attribute. Compound states automatically render as larger containers with their child states inside. Final and history states reject children. Parallel-region authoring is intentionally reserved for Stage 2.

## Stage 2: parallel regions and recursive hierarchy

Parallel states now support explicit region creation. Select a parallel state and choose **Add region**, supplying a region ID and its initial child ID. Regions are rendered side by side, while ordinary compound-state children are rendered vertically. Recursive state nesting is supported to a maximum editor depth of 64, with focused coverage for 30 nested levels. Moving a compound or parallel container moves all descendants. Validation reports malformed parallel regions, invalid initial children, and depth overflow.

### Parallel-region robustness and drag containment

Parallel-region input is now normalized before XML generation, preventing undefined-value `.replace()` failures and routing errors back to the region dialog. A state can now be dragged into another state or parallel container. The deepest eligible destination under the dragged state's center glows green. Final and history states glow as invalid destinations. Dropping on a valid destination reparents the complete SCXML subtree through a WorkspaceEdit, preserving undo/redo and recursive descendants.

### Nested-state drag/drop fix

Nested SVG state groups propagate pointer events to ancestor groups. That caused the parent state handler to overwrite the actual dragged state, so the reparent message was never reliably sent for the intended state. State drag handlers now stop propagation, only the pointer-capturing state may complete the drop, the pointer location is used as the containment probe, and overlapping containers are resolved by deepest hierarchy level. The destination glows green while eligible.

#### State movement regression fix

State dragging now uses one SVG-level pointer-move and pointer-up controller instead of per-state move/up handlers. Pointer capture is held by the SVG canvas, ordinary movement updates the selected state and descendants continuously, and reparenting is evaluated only when the drag ends over a valid glowing destination. This restores free state movement while retaining drag-to-reparent behavior.

###### Pointer-capture correction

The SVG canvas was attempting to capture a pointer whose pointer-down target was the state group. Chromium can reject that capture, preventing the drag lifecycle from continuing. Pointer capture is now requested from the source state itself, guarded against unsupported capture, while move/up/cancel tracking runs at the window capture phase. This keeps ordinary state dragging active even when the pointer leaves the state or SVG viewport.

######## State drag mouse-event fallback

State movement now uses `mousedown`, window-capture `mousemove`, and window-capture `mouseup` rather than pointer capture. Transition connector dragging continues to use pointer events independently. This removes the Chromium/VS Code webview pointer-capture dependency that prevented existing SVG states from moving on some Windows installations.

######### Explicit state drag surface

Each state now has a transparent SVG drag surface over its 66-pixel header. A single delegated canvas handler starts state movement only from that surface. This removes ambiguity from nested SVG groups, compound-state backgrounds, text, transition handles, and browser hit-testing. Transition handles remain separate and continue to create transitions.

########## Containment and attached-transition correction

Containment is now selected from actual state-rectangle overlap rather than the mouse pointer alone. A destination must overlap at least 20 percent of the smaller state rectangle, and the deepest overlapping eligible state wins. Drop targeting is recomputed on mouse-up. Reparenting now clears saved positions for the entire moved subtree and sends the cleaned layout atomically with the SCXML reparent request.

Transition routes are recalculated after every drag from the current source and target rectangles. The router selects the nearest horizontal or vertical sides and keeps both endpoints attached while either state moves.

## Hierarchy moves are document edits

Dragging a state across a hierarchy boundary now changes the SCXML document immediately. Dropping a nested state on empty chart space moves it to the `<scxml>` root. Dropping it on a different compound or parallel state moves it beneath that state. Dropping within its current parent only changes the saved visual layout. If the moved state was the old parent's `initial` child, that stale `initial` attribute is removed. These operations use `WorkspaceEdit`, so they are dirty, saveable, and undoable like other XML changes.

## Dialog cancellation fix

Cancel buttons now use `type="button"` and explicit close handlers, so HTML required-field validation is not triggered. Cancel clears temporary IDs, errors, requested positions, and parent/transition context. Escape uses the same cleanup path for state, region, and transition dialogs.

## Parallel-state property and visualization

The state property panel now includes a **Parallel state** checkbox. Existing `<parallel>` elements load with the checkbox selected. Applying the property converts `<state>` to `<parallel>` or back while preserving the state body. Parallel states show an amber **E** badge in the top-right corner. When a parallel state contains two or more direct child regions, amber dashed divider bars are drawn between those regions.

## Initial-state scopes and marker

Initial states display a filled green circle with a white outline in the upper-left corner. The `<scxml>` root has at most one direct initial child. Each ordinary compound `<state>` independently has at most one direct initial child. A `<parallel>` has no single initial child because every direct region is entered, so each direct region displays the marker and its Initial checkbox is read-only. Each region can still define one nested initial child.

## Parent selection and confirmed drag reparenting

State properties now show the current parent in a **Parent** dropdown. The dropdown includes the SCXML root and every eligible state or parallel container, while excluding the selected state, its descendants, final states, and history states. Applying state changes reparents the state when the selected parent changes. Dragging across a hierarchy boundary now opens a confirmation dialog naming the proposed parent; cancel restores the previous rendered layout without modifying SCXML.

## Initial pseudostate tags

The diagram now renders SCXML `initial` references as initial pseudostates: a solid green circle above the target with an arrow entering the state. The root `<scxml initial="...">` marker appears at the top level of the state-machine diagram. Ordinary compound states also render a marker above their selected initial substate. Parallel states do not render a single initial pseudostate because all direct regions are entered.

## Left-click property selection

Left-clicking any state body or header selects it and shows its properties in the right panel. Left-clicking a transition line, its event/condition label, or the padded area around the label selects that transition and scrolls its property section into view. Transition hit testing uses a 16-pixel invisible path and a padded label rectangle; dragging remains independent.

## State left-click correction

A state press previously set the click-suppression flag immediately, so an ordinary left-click was treated as the end of a drag and never selected the state. Click suppression now starts only after the pointer actually moves. A press and release without movement selects the state and refreshes the property panel; a real drag continues to move the state without triggering selection afterward.

## Independent chart and property scrolling

The custom editor now locks the outer webview to the available VS Code editor height. The chart canvas and properties sidebar are separate scroll containers. The chart keeps both horizontal and vertical scrollbars, while the properties sidebar has its own vertical scrollbar. Scrolling one pane no longer moves the other pane away from the selected state or properties.

## Parallel divider coordinate fix

The amber dashed parallel-region separators were being emitted into the root SVG with coordinates calculated relative to the parallel state. Because the separator elements are not nested inside the state's translated SVG group, those relative values appeared as unrelated vertical background lines. Separators now use absolute chart coordinates and are bounded from the parallel state's header divider to its bottom edge.

## Parallel divider drag synchronization

Parallel-region separator coordinates are recalculated during every drag after transition routes update. Each separator stores its parallel-state ID and region-pair index and derives its endpoints from live parent and child positions, so moving a parallel state, an ancestor, or its regions keeps the dashed bars attached.

## Initial pseudostate drag synchronization

Initial pseudostate circles and arrows are now recalculated during every state drag. Each marker follows its `data-target` state using the live layout position and dimensions. This covers root initial states, nested compound-state initial children, movement of an initial child itself, and movement of an ancestor containing the initial child.

## SCXML shallow and deep history

Compound and parallel states can now contain SCXML `<history>` pseudostates. Use **Add history** from the selected state's properties or context menu, choose `shallow` or `deep`, and optionally provide the history element's default transition target. Shallow history is rendered with an **H** badge; deep history uses **H***. The history properties panel can change the type and fallback target. History elements remain nested under their owning state, cannot contain child states, and may have at most one default transition.

### History command wiring correction

The history controls were present, but the webview called an undefined `openHistoryDialog` function and the extension host did not handle `createHistoryState` or `updateHistoryState`. The dialog, validation, webview message, WorkspaceEdit, selection, redraw, cancellation, and history-specific error routing are now connected end to end.

## Stage 1: root properties and explicit initial transitions

The **Document Properties** toolbar action edits the `<scxml>` root attributes: `name`, required `version`, SCXML namespace, `datamodel`, `binding`, `xml:base`, and initial target. Root and compound-state initial selection can use either the compact `initial="stateId"` attribute or an explicit `<initial><transition target="..." cond="..."/></initial>` element. Existing explicit initial transitions are parsed into the diagram, drive the initial pseudostate marker, and can be converted back to the attribute form without altering unrelated state content.

### Stage 2: entry, exit, and transition executable content

Ordinary, parallel, and final states now expose ordered **On entry actions** and **On exit actions** editors. Every existing transition exposes its own ordered executable-action editor. Stage 2 supports the standard `<raise>`, `<log>`, `<assign>`, and `<script>` actions plus namespaced extension actions. Shortcut buttons insert valid starter markup while the editable XML area preserves document order and expressions. Applying an empty action area removes the corresponding `<onentry>`, `<onexit>`, or transition body. Validation requires `raise@event` and `assign@location`, rejects mixed `script@src` and inline script content, checks balanced action elements, and preserves transition attributes while switching between empty and container transition forms.

##### Generated webview script newline escaping fix

The Stage 2 action shortcut was embedded in a generated webview script. Newline escapes were consumed by the outer TypeScript template and became literal line breaks inside a single-quoted browser JavaScript string. That ended the browser script early, displayed the remaining source below the diagram, and disabled editor interactions. Nested newlines are now escaped for the generated script.

###### Embedded script closing-token correction

Escaping the newline characters was necessary but not sufficient. HTML parsers recognize a literal `</script>` sequence even when that sequence appears inside a JavaScript string. The executable-content shortcut therefore still closed the webview's main script early. The shortcut now constructs the SCXML script element from split string fragments (`<scr` + `ipt>` and `</scr` + `ipt>`), ensuring the generated webview source never contains a nested literal closing-script token.

### Stage 3: conditional and iterative executable content

Executable-content editors now support SCXML `<if>`, `<elseif>`, `<else>`, and `<foreach>` structures in on-entry, on-exit, and transition actions. **+ if** inserts an ordered three-branch starter structure, while **+ foreach** inserts `array`, `item`, and optional `index` fields with a nested action. Validation requires `if@cond`, `elseif@cond`, `foreach@array`, and `foreach@item`; requires `elseif` and `else` to be direct children of `<if>`; prevents branches after `<else>`; and requires container forms for `<if>` and `<foreach>`. The script snippet continues to avoid a literal nested HTML closing-script token.

### State, history, and transition deletion correction

Deletion no longer relies on the browser `confirm()` API, which is not reliably available in VS Code webviews. Property-panel delete buttons and context-menu delete actions now open an in-webview confirmation dialog. Selecting a state or history and pressing **Delete** or **Backspace** opens the same dialog; selected transitions use the same keyboard workflow. Keyboard deletion is ignored while focus is in an input, textarea, select, content-editable area, or another modal dialog. Deleting a compound state removes its complete subtree, while deleting a history pseudostate removes only that history element and cleans transition targets that reference it.

### Final-state circle authoring and interaction
Final states are available from Add State and Add Substate by selecting `final`. They render as compact 96 by 96 dark-red double circles with centered IDs. The circular surface supports selection, dragging, saved layout, hierarchy moves, incoming transition routing, deletion, undo, and redo.

#### Final-state transition attachment correction
Final states now use a 96-by-96 routing box matching the rendered symbol. Transition routing is shape-aware: rectangular states attach at the nearest side, while final-state endpoints intersect the dark-red outer circle at its 42-pixel radius. The arrow remains attached during initial rendering and live dragging.

### Stage 4: final-state data and transition completion
Final states support `<donedata>` using expression, inline content, or parameter modes. Transition properties support default, internal, and external types, and an empty target creates a targetless transition. Final-state validation rejects children and outgoing transitions.

#### Stage 4 webview runtime correction
The malformed nested template expressions used for done-data initialization caused the browser to terminate the generated editor script, display script characters in the chart, and skip all selection and editing handlers. Done-data mode now uses an escaped HTML data attribute, and the selected final-state ID is read from the body data attribute.

###### Stage 4 generated regular-expression escaping correction

The done-data parameter parser placed `/\r?\n/` inside the outer TypeScript HTML template. The outer template converted those escapes into literal carriage-return and newline characters inside the generated browser JavaScript regular expression. That broke the webview script before its event handlers were installed and left punctuation fragments visible above the chart. The source now uses `/\\r?\\n/`, so the generated browser script receives the intended `/\r?\n/` expression.

### Stage 5: SCXML data models and data declarations

Document properties and ordinary/parallel state properties now edit ordered `<datamodel>` declarations. Rows use `id | expr|src|content | value`, supporting expression initialization, external sources, and inline XML/text content. Applying an empty editor removes the corresponding data model. Validation requires XML-compatible IDs, unique IDs within each scope, and a non-empty value. Existing declarations load in document order. Transition create/update now also writes `type="internal|external"`, completing the Stage 4 transition-type path. Generated webview line parsing uses double-escaped CR/LF expressions to avoid corrupting the browser script.

#### Stage 5 validator initialization correction

The Stage 5 parser invoked recursive state validation before the `validateData` function had been initialized. Because `validateData` was declared with `const`, opening any chart containing a state could throw from the temporal dead zone during document validation. The data validator is now initialized before state traversal. VS Code diagnostic updates are also guarded so malformed input is reported as an SCXML diagnostic instead of escaping through the workbench event handler, and malformed webview messages are rejected explicitly.

#### Selection scroll-position preservation
Selecting a state or transition rebuilds the webview to refresh the properties sidebar. The chart now stores its horizontal and vertical offsets with `acquireVsCodeApi().setState()` before selection and while scrolling, then restores those offsets after the rebuild. State selection resets only the properties sidebar to its top. Transition selection scrolls only the properties sidebar to the selected transition section. Left-click and context-menu selection use the same viewport-preserving path.

#### Bidirectional and parallel transition separation
Transitions sharing the same state pair now use separate cubic lanes. Reverse directions are placed on opposite sides of the center line, with 36 pixels between adjacent lanes. Additional transitions between the same states receive additional lanes. Labels move with the route, and separation is recalculated while states are dragged.

### Stage 6: send and cancel event communication

Executable-content editors now support SCXML `<send>` and `<cancel>` actions in on-entry, on-exit, and transition action lists. **+ send** inserts an internal delayed-event starter with `event`, `target`, `delay`, and `id`; **+ cancel** inserts a matching `sendid` cancellation starter. Validation supports literal/expression attribute pairs, requires an event form for send and a send-ID form for cancel, validates `<param name>` with exactly one of `expr` or `location`, and prevents combining `<content>` with `<param>` inside one send.

#### Stage 6 generated action-factory syntax correction

The Stage 6 shortcut factory omitted the closing quote after the generated `</if>` snippet when the new `foreach`, `send`, and `cancel` ternary branches were added. The extension-side TypeScript compiled because the defect was inside generated webview JavaScript, but the browser stopped parsing the webview script, displayed JavaScript punctuation above the chart, and never installed drag or selection handlers. The `if` string is now closed before the `foreach` branch, and a regression test checks all Stage 6 branch boundaries.

### Stage 7: invoke and finalize

Ordinary and parallel states now expose an **Invocations** XML editor for one or more ordered `<invoke>` elements. The **+ invoke** shortcut inserts an SCXML child-service starter with `id`, `type`, `src`, `autoforward`, one `<param>`, and a `<finalize>` action block. Validation enforces the mutually exclusive pairs `id/idlocation`, `type/typeexpr`, and `src/srcexpr`; prevents combining `src` or `srcexpr` with `<content>`; permits at most one `<content>` and one `<finalize>` per invocation; validates invocation parameters; and applies the existing executable-content validation to `<finalize>`. Clearing the editor removes invocations while preserving unrelated state content.

#### Open invoked SCXML charts

Each literal `src` invocation and inline `<content><scxml>...</scxml></content>` invocation now gets an **Open** button in the selected state's Invocations section. A relative `src` is resolved relative to the owning SCXML file and opened with the graphical `scxml.stateChart` custom editor in another editor tab. VS Code reuses the same document tab when the target is already open. Inline SCXML content is opened as an untitled SCXML document and reused for subsequent opens during the parent editor session. Missing files and invokes that only use expression-based `srcexpr` or non-SCXML content produce explicit editor errors rather than opening an invalid target.

#### Invoke nodes in the diagram
Each direct `<invoke>` is shown as a blue state-like card inside its owning state or parallel region. The card displays **INVOKE**, the invocation ID or source label, and its relative `src`, `inline SCXML`, or `dynamic invocation` detail. Invoke cards participate in parent sizing, so they remain contained and do not overlap child states. Clicking a card opens the invoked chart. Invoke cards are not independently draggable because `<invoke>` is state content, not a separate SCXML state; moving the owning state moves the card.

##### Recursive invoked-chart navigation

Double-click an invoke card with a literal SCXML `src` or inline SCXML content to open the child chart in another graphical editor tab. A child chart opened this way shows **Back to Parent State** beside **Show XML Source**. The same behavior works recursively, allowing parent, child, and deeper invoked SCXML files to be traversed in either direction.

### Stage 8: explicit initial and history transition actions

Explicit root and compound-state `<initial><transition>` elements now expose ordered executable-action editors. History pseudostates with a default transition expose the same action editor for their fallback transition. The editors reuse the standard action snippets and executable-content validation, preserve transition targets and conditions, and convert between empty and container transition forms as actions are added or cleared. Structural diagnostics now report event-bearing initial and history default transitions because both transition kinds must be eventless.

#### Clickable initial pseudostates

The green initial pseudostate circle and its arrow are now selectable. Clicking the root initial marker opens **SCXML document properties** at the root initial-transition settings. Clicking a compound state's initial marker selects the owning compound state and exposes its initial target, explicit-initial option, condition, and executable actions. Right-clicking an initial marker offers **Edit initial transition**. The selected marker receives a brighter green outline, chart scroll position is preserved, and marker clicks do not fall through to the target state.

### Stage 9: transition semantics and validation
Transition editing now validates SCXML target-set semantics. Internal transitions must originate from compound states and remain within the source hierarchy. Multi-target transitions reject duplicates, ancestor/descendant conflicts, mutually exclusive targets, and multiple targets in the same parallel region; valid fan-out across different regions of a common parallel ancestor is accepted. Shallow-history fallback targets must be direct children of the history owner, while deep-history fallbacks must remain descendants. Unconditional eventless cycles are reported as structural problems.

Eventless transitions are labeled with `ε`, use dashed routes, and are identified as **Eventless / automatic** in transition properties. Multi-target transitions display a shared junction indicator and a fan-out semantic label. Selecting any branch continues to select the complete transition.

#### Properties action-button layout

Property action groups now use a bordered three-column CSS grid. At most three buttons appear on each row, and additional actions wrap to the next row instead of extending beyond the 310-pixel properties sidebar. Buttons fill their grid cell, allow multi-line labels, and have a visible border. State and transition modal dialogs retain a compact two-column action layout for Cancel/Confirm pairs.

### Stage 10: source-ranged diagnostics and schema validation
SCXML problems now include exact source offsets, severity, and stable diagnostic codes. VS Code underlines the offending XML element or attribute instead of placing every problem on line one. Clicking a problem in the graphical editor opens the XML source and selects the corresponding range. The validator checks SCXML elements, parent/child relationships, allowed and required attributes, namespaces, and single-instance initial/datamodel/donedata elements while permitting prefixed extensions. Stage 10 also removes the duplicated `data-target-count` SVG attribute.

### Stage 11: completion events and behavioral validation
The validator analyzes reachability and completion behavior. Unreachable states, compound states without an initial child, and parallel regions without a final state are warnings. Event descriptors are tokenized and checked. `done.state.<id>` and `done.invoke.<id>` references are validated. Transition properties provide navigation buttons to the generating state or owning invocation state.

##### Collapsible validation problems
The validation panel is expandable and collapsible. Its compact summary shows separate error and warning counts. Expanded content is capped at 38 percent of the editor height or 320 pixels and scrolls internally. The expanded/collapsed state persists across webview rebuilds, state selection, transition selection, and property updates. The summary toggles the panel, and the expanded view includes a dedicated **Collapse** button.

###### Collapsible Problems runtime correction
The generated webview declared `const problemsPanel` and `const saveProblemsState` twice. Duplicate `const` declarations stopped browser JavaScript parsing, displayed punctuation above the chart, and prevented drag and selection handlers from loading. The duplicate declaration is removed and a regression test requires exactly one declaration of each variable.

### Stage 12: editable inline invoked charts
Inline invoked charts can be edited in their own graphical editor and written back with **Apply to Parent Invoke**. Applying replaces only the nested `<scxml>` element, preserves invoke metadata and surrounding parent content, and uses a parent WorkspaceEdit for undo/redo. Recursive inline invocation remains supported.

### Stage 13: semantic rename and state-reference navigation
State rename updates `initial`, `target`, generated `done.state.<id>` descriptors, and statically recognizable `In('stateId')` or `In("stateId")` references. Saved diagram positions transfer to the new ID. Selected-state properties list incoming transitions and unique outgoing targets; entries navigate to the exact transition or destination state while preserving the chart viewport.

#### Stage 13 generated navigation runtime correction

The incoming-transition navigation listener closed `postMessage` in the wrong order inside the generated webview program. The extension TypeScript remained valid because the defect was text inside the outer HTML template, but the browser reported `SyntaxError: missing ) after argument list`, displayed punctuation above the chart, and did not install any interaction handlers. The listener now closes `postMessage`, the callback, `addEventListener`, and `forEach` in the correct order. A regression test covers this exact boundary, and the fully rendered webview program is syntax-checked during this correction.

### Stage 14: SCXML outline and breadcrumb navigation
The graphical editor includes a hierarchy-aware **SCXML Outline** beside the chart. It shows the document root, nested states, parallel states, finals, histories, transitions, and invocations. Selecting an entry navigates to its chart properties or opens an invoked chart. A clickable breadcrumb bar shows the root-to-selection path and exact selected transition. The outline collapses to a 38-pixel rail, and this preference persists across webview refreshes.

#### Outline and breadcrumb reveal in the chart

Selecting a state or transition from the SCXML Outline, breadcrumbs, or the state Navigation section now scrolls the chart horizontally and vertically to the corresponding graphical element. States are centered in the visible chart viewport and briefly receive a bright-blue reveal outline. Transition navigation centers the selected transition route using its rendered SVG path bounds. Navigation reveal overrides the previously saved viewport only for that explicit navigation action; ordinary state selection, property updates, and webview refreshes continue preserving the existing chart scroll position.

##### Stage 14 editor-open correction

The chart-reveal update passed `revealRequest` into `renderPage()` but did not declare the variable inside `resolveCustomTextEditor()`. The initial `update()` therefore threw before assigning `panel.webview.html`, leaving the custom editor without a valid input and causing VS Code to report `Assertion Failed: Argument is undefined or null`. The reveal request is now declared before the update callback and initialized to `undefined`; a regression test verifies declaration order and uniqueness.

#### Stage 14 reveal-request TypeScript correction

Transition navigation now normalizes the incoming state ID and transition index into local `string` and `number` values before updating editor selection or constructing the reveal request. This removes the strict-TypeScript error caused by assigning `selectedId`, whose declared type includes `undefined`, to the required `revealRequest.stateId` string field. Invalid transition-selection messages are rejected before rendering.

##### Parent navigation toolbar emphasis

When a chart has been opened from an invoked parent, **← Back to Parent State** is now the first toolbar action, immediately before **Show XML Source**. The button uses a distinct purple navigation color, stronger weight, hover styling, and a visible focus outline so the dynamic parent-child context is obvious. Root charts do not render the button because no parent URI exists.

### Stage 15: event catalog and produced-event validation

Transition editors now provide a document-aware event catalog and HTML completion list. Suggestions combine event descriptors already used by transitions, literal events produced by `<raise>` and `<send>`, generated `done.state.<id>` and `done.invoke.<id>` completion events, plus `error.execution` and `error.communication`. The catalog appears above the selected state's transitions; clicking an entry inserts it into the active transition event field, or into the new-transition field when no event input is active.

Validation now distinguishes transition event descriptors from produced event names. Transition `event` may contain whitespace-separated descriptors and wildcards such as `door.*`. In contrast, literal `raise@event` and `send@event` must contain one concrete event name; whitespace-separated lists, `*`, and suffix wildcards are reported as errors. Expression-based `send@eventexpr` remains permitted.

### Stage 16: structured send-action editor
**+ send** opens a structured modal for the mutually exclusive literal/expression forms of event, target, type, ID, and delay, plus optional namelist. The extension host validates and serializes the chosen fields before inserting the resulting `<send/>` into the selected executable-content editor.

#### Stage 16 structured-send webview runtime correction
The structured-send modal markup and click handlers were added without declaring `sendDialog`, `sendDialogError`, `structuredSendTarget`, or `openStructuredSendDialog` in the generated browser program. The resulting reference failure occurred while handlers were being installed, leaving later chart interactions unavailable. The modal runtime is now initialized before shortcut wiring, resets all fields when opened, reports host validation errors inside the send dialog, and clears transient state on cancel or successful insertion.

### Stage 17: source-preserving XML editing foundation

The edit engine now includes an offset-aware XML source tree (`src/xmlSource.ts`). It records exact opening-tag, closing-tag, attribute, parent, and direct-child ranges while skipping comments, CDATA, processing instructions, and declarations. State lookup, immediate-parent lookup, direct executable child lookup, and direct invoke lookup now use syntax nodes instead of nested-element regular expressions.

Edits continue to splice only the selected source range, preserving unrelated whitespace, comments, quote style, namespace-prefixed extensions, CDATA, scripts, attribute order, and inline XML. Focused round-trip tests cover fake elements inside comments and CDATA, `</state>` text inside scripts, foreign namespace elements, nested inline SCXML, and direct-child transition/invoke selection. This stage establishes the source-preserving foundation; subsequent stages can migrate the remaining root/datamodel/donedata scanners to the same tree without changing public editor behavior.

### Stage 18: source-tree migration for root, initial, data, and inline invoke edits

The source-preserving XML tree now drives SCXML root-property edits, explicit `<initial>` creation/removal, initial-transition executable actions, root and state-local `<datamodel>` blocks, final-state `<donedata>`, and inline invoked `<scxml>` replacement. Each operation resolves direct children from the owning syntax node, reparses after offset-changing attribute edits, and splices only the exact target range.

This migration prevents nested inline SCXML, `<content>` payloads, comments, CDATA, namespaced extension elements, or element-like strings from being mistaken for root-level data models, done data, initial transitions, or invoked charts. Existing attribute order, extension attributes, comments, whitespace, and unrelated child bytes remain intact. Focused regression tests cover nested datamodel isolation, direct inline-child selection among multiple invokes, extension preservation, and initial-action edits beside transition-like XML content.

### Stage 19: source-preserving transitions, state deletion, and semantic rename
Ordinary transition create, update, and delete operations now resolve direct `<transition>` children from the owning state syntax node. Transition payloads inside `<content>`, extensions, inline invoked charts, comments, and CDATA are not mistaken for chart transitions. State creation and deletion use exact root/state ranges, while semantic rename updates only parsed `initial`, `target`, `event`, and recognizable `In()` attributes. History transition updates and state-depth calculation also use syntax relationships.

### Stage 20: source-preserving hierarchy creation and reparenting
Child-state creation, parallel-region creation, history creation, and drag/drop reparenting now use parsed XML source nodes and exact parent closing ranges. They no longer calculate boundaries from tag-name lengths or search for the last `</scxml>` string. Self-closing owners are expanded through their syntax range, while existing comments, CDATA, extension elements, attributes, and unrelated child ordering remain unchanged.

Reparenting removes the exact selected subtree, clears only the old owner's actual `initial` attribute when it references the moved state, and inserts the unchanged subtree at the parsed destination boundary. Element-like text in comments, CDATA, inline content, and extensions cannot redirect the move. Focused tests cover comments that mimic parents, CDATA containing closing tags, extension children, parallel regions, history fallback transitions, moves between parents, and moves back to the SCXML root.

### Stage 21: source-preserving executable content and invocation editing
On-entry, on-exit, ordinary transition, initial-transition, and history-transition executable bodies now resolve and replace exact syntax-tree elements. Direct `<onentry>`, `<onexit>`, and `<transition>` ownership is enforced, so similarly named elements inside extension payloads, `<content>`, descendant states, and inline invoked charts are not edited accidentally. Existing element attributes and namespace-qualified names remain unchanged while only the selected body is replaced.

Invocation reading, replacement, validation, navigation, and inline-child discovery now operate on direct parsed `<invoke>`, `<param>`, `<content>`, `<finalize>`, and nested `<scxml>` nodes. The editor removes only direct invocations of the selected state, preserves extension elements and comments between them, validates parameter exclusivity and finalize actions structurally, and prevents nested invoked-chart services from leaking into the parent's invocation list.

### Stage 22: XML parser hardening and final source-tree mutation gaps
The source-preserving parser now reports structured problems for mismatched or unexpected closing elements, unclosed elements, unterminated comments/CDATA/processing instructions, duplicate attributes, invalid qualified names, multiple document roots, and text outside the root. Schema validation consumes the parsed source tree instead of scanning tags with a document-wide regular expression, so comments, CDATA, payload XML, and inline text cannot create false SCXML elements or attributes.

State-kind conversion now replaces the exact parsed opening and closing qualified names, preserving namespace prefixes and avoiding `lastIndexOf()` failures in recursively nested states. Nested initial-state assignment now updates the parsed parent attribute through `setSourceAttribute()`, preserving parent quote style, extension attributes, and unrelated source bytes.

##### Outline leaf-state transition visibility correction

Simple states that own transitions or invocations now open their outline group automatically. Previously the outline expanded a state only when it had child states. A leaf state such as `stopped` could therefore own a valid `start` transition that was drawn in the chart but hidden beneath a collapsed, unmarked outline group, while a compound state such as `running` visibly listed its `stop` transition. The expansion condition now considers child states, direct transitions, and direct invocations.

### Stage 23: structured cancel and complete send-content authoring
The fixed cancel shortcut is replaced by a structured modal for literal `sendid` or expression `sendidexpr`. The structured send dialog now supports ordered parameter rows (`name | expr/location | value`) and expression or inline `<content>`. Host-side builders reject missing values, invalid parameter identifiers, conflicting parameter/content forms, and produce only the selected SCXML attributes and children.

### Stage 24: complete SCXML schema, ordering, and lexical validation
The source-tree validator now enforces SCXML root conformance, legal children, child ordering, cardinality, required and allowed attributes, IDs and IDREF/IDREFS, namespace-prefix declarations, literal/expression exclusivity, URI references, booleans, delays, namelists, direct initial targets, and element-specific empty/content constraints. Structured checks cover data, content, param, script, transition, initial, history, send, cancel, invoke, finalize, and done-data forms while continuing to permit declared namespace extensions. Every diagnostic uses the exact element or attribute source range and a stable `schema.*` code.

### Stage 25: data-model-aware expression validation
The validator now selects expression rules from the nearest `<scxml datamodel>` scope, including inline invoked charts. The default/null model accepts boolean combinations of `In('stateId')`, `In("stateId")`, `true`, and `false`, validates referenced state IDs, and reports data declarations, assignments, loops, scripts, value expressions, and location expressions that the null profile cannot support.

The ECMAScript profile uses Acorn to parse conditions, value expressions, arrays, dynamic communication attributes, and inline scripts without executing them. Assignment locations, send/invoke ID locations, cancel ID expressions, and foreach item/index variables must be assignable identifiers or member expressions. XML entities are decoded before parsing and diagnostics underline the exact attribute value or script element. XPath and processor-defined profiles remain usable but receive explicit warnings that deep syntax validation is not performed.

#### Stage 25.1: stabilization fixes
The structured-send dialog now renders the parameter and content controls already consumed by its browser runtime. Structured cancel has a complete extension-host request/response path, and Problems links open the XML editor, select the exact diagnostic range, and center it when needed. The Stage 24 and Stage 25 regression fixtures again contain real SCXML documents.

#### Stage 26: consolidated static-conformance validation
Static validation now has one source-tree implementation. Element/attribute schema rules, produced-event names, transition event descriptors, completion-event references, invoke IDs, references, and data-model expressions are emitted only by `validateScxmlSource()` with exact source ranges and stable codes. `parseScxml()` now builds the chart model and performs only cross-state behavioral analysis such as transition target-set compatibility, internal-transition domains, history scope, eventless cycles, reachability, parallel completion, and nesting depth. The duplicated document-wide regular-expression validators for transitions, initial/history transitions, raise, assign, script, conditionals, foreach, send, cancel, invoke, root values, and completion events have been removed. Problem messages are deduplicated, behavioral diagnostics use `behavior.*` codes, and XML-like text inside comments, CDATA, payload content, and inline scripts cannot create duplicate or false static diagnostics.

#### Stage 27: invocation and I/O processor semantics
Invocation and communication validation now recognizes the SCXML processor alias and W3C processor URI, source URIs, `#_internal`, `#_parent`, `#_<invokeid>`, and `#_scxml_<sessionid>` targets. Literal send targets referencing invocations are resolved against parsed invoke IDs, completion descriptors are linked to the same ID registry, duplicate invoke IDs are reported, and inline SCXML content is restricted to the SCXML processor type. The structured invoke form supports literal or location IDs, literal or expression processor types, source URI/source expression/inline SCXML modes, autoforward, namelist, ordered params, and finalize executable content. Host-side serialization validates parameter exclusivity, complete inline charts, and finalize actions before insertion.

#### Stage 28: structured executable-content authoring
On-entry, on-exit, and transition content now expose parsed ordered-action summaries beside the Advanced XML escape hatch. Each direct action remains one source-preserving item, including nested if/foreach trees and qualified extension actions. The edit engine provides validated ordered-list serialization plus exact move, delete, and replacement operations for webview action controls.

#### Stage 29: XPath and custom data-model profiles
The editor now performs non-evaluating XPath lexical validation for value expressions, conditions, locations, foreach variables, balanced predicates, function calls, and recognized XPath axes. XPath scripts are rejected because the SCXML XPath data-model note does not define inline script execution. Processor-defined data models can be mapped through `scxml.dataModelProfiles` to `ecmascript`, `xpath`, or `none`, with independent switches for scripts, data declarations, assignments, and foreach. Profiles are applied to normal and inline invoked charts using each nearest `scxml@dataModel` scope, and configuration changes revalidate open SCXML documents immediately.

Example:
```json
{
  "scxml.dataModelProfiles": {
    "vendor-model": {
      "expressionLanguage": "ecmascript",
      "allowScript": false,
      "allowData": true,
      "allowAssign": true,
      "allowForeach": true
    }
  }
}
```

#### Stage 30: normative transition analysis
Behavioral analysis now computes transition domains and static exit sets, applies descendant source-depth priority, detects document-order conflicts for overlapping exit sets, validates internal descendant domains, and reports unconditional eventless dominance. Stable codes include `behavior.depthPriority`, `behavior.documentOrder`, `behavior.transitionDomain`, and `behavior.eventlessDominance`.

##### Stage 31: SCXML execution simulator
A prominent green **▶ Simulate** button appears immediately before **Show XML Source**. It initializes compound and parallel configurations, stabilizes eventless transitions, accepts external events, highlights active atomic states, and displays a chronological trace. This initial simulator remains side-effect free and does not execute scripts, external I/O processors, or invoked services.

###### Stage 31 simulator webview freeze correction
The simulator active-state highlighter no longer emits a dynamically quoted CSS selector inside the generated browser program. It now resolves state nodes through their `data-id` values, avoiding a generated-script syntax failure that prevented every toolbar, selection, and drag handler after it from loading. Simulator controls use guarded listener registration, and browser errors or rejected promises are forwarded to the extension host as visible SCXML editor errors.

######## Stage 31 generated simulator-trace newline correction
The remaining editor freeze was caused by the simulator trace renderer embedding `join('\n')` inside the outer TypeScript webview template. The outer template converted that escape into a literal newline inside a single-quoted generated JavaScript string, so Chromium rejected the entire webview program before any toolbar, selection, or drag handlers were registered. The nested newline is now double-escaped so the browser receives a valid `join('\n')` expression. A regression test checks this exact generated-script boundary.

######### SCXML-root transition-domain correction
Top-level sibling transitions now use the implicit `<scxml>` root as their legal transition domain. Stage 30 previously searched only state ancestors, so transitions such as `a -> b` and `b -> c` incorrectly produced `behavior.transitionDomain`. Normative analysis now models state and SCXML-root domains explicitly and calculates a root-domain exit set across the chart. The Stage 31 simulator uses the same rule and clears the prior active root configuration before entering a top-level sibling target. Internal transitions remain restricted to descendants of their compound source.

########## Interleaved state-child ordering correction
The schema validator no longer imposes a fixed sequence on direct children of `<scxml>`, `<state>`, and `<parallel>`. These content models are interleaved, so a transition may legally appear after nested states. Child legality and element-specific rules remain enforced. Sequential ordering checks remain for `final`, `invoke`, `send`, and `donedata`.

###### Stage 31 delayed send execution
The simulator now executes literal `<send>` and `<cancel>` actions in transition, onentry, and onexit content. Delays in `ms` and `s` are scheduled by the extension host, delivered back to the same simulator session, traced, and followed by automatic transition processing and active-state highlighting. Immediate sends and `<raise>` use microtasks; reset, restart, panel disposal, and cancel clear pending timers. Dynamic event/delay expressions and external I/O targets remain outside this side-effect-free simulator stage.

####### Stage 31 SimulationResult test-contract correction
The delayed-send simulator returns `SimulationResult`, containing `snapshot` and scheduler `effects`. Earlier simulator regression tests still accessed the former direct `SimulationSnapshot` shape. Those tests now read active states through `result.snapshot.active`, matching the production API used by the extension host. A focused contract test prevents future simulator return-shape changes from leaving older tests uncompilable.

####### Stage 31 blank simulator-event validation
Sending a blank simulator event is now handled entirely inside the simulator panel. The event input receives the VS Code error border/background, focus remains on the field, and the panel displays **Please enter valid transition name.** No webview operation error is raised and no Add State dialog is opened. The extension host also rejects blank simulator-event messages defensively and returns the same inline validation response.

######## Stage 31 simulator-close highlight correction
Closing the simulator now removes every `simulator-active-state` class before returning to normal editor mode. The selected state therefore falls back to the standard blue editor-selection outline, while unselected states return to their normal styling. Closing also sends `stopSimulation` to the extension host, clears delayed-send timers, and discards the simulator session so no pending event can restore a green highlight after the panel is closed.

######## Stage 31 simulator data-model inspector
When an SCXML document contains a root `<datamodel>`, the simulator displays a **Data Model** section between the event controls and execution trace. Initial `data@expr` values are evaluated for safe ECMAScript literals, arrays, objects, variables, member access, arithmetic, comparisons, logical operations, and conditional expressions. Literal `<assign location="..." expr="...">` actions in transition, onentry, and onexit content update the simulator data model immediately, and the inspector refreshes after every microstep. `<log label="..." expr="...">` evaluates against the current data and appends output to the trace and simulator log list. Arbitrary function calls and scripts remain disabled.

######### Stage 31 simulator data editing and change trace
Simulator assignments now trace explicit before-and-after values. Root data-model variables are editable ECMAScript expressions with Apply and Enter support. Manual edits affect only the current session, refresh immediately, and are traced as `Data edit name: before -> after`; Reset restores SCXML-declared values.

########## Stage 31 foreach and transition-condition execution
The simulator now executes nested `<foreach>` actions in document order. The array expression is evaluated against the current ECMAScript data model; `item` and optional `index` locations are assigned on every iteration, and nested executable actions run recursively. Transition `cond` expressions are evaluated against the updated data model and traced as true or false. Foreach traces include the iteration count and each item/index assignment. A 10,000-iteration limit prevents runaway simulator work.

########### Stage 31 shallow and deep history execution
The simulator records history before an owning configuration exits. Shallow history stores active direct children; deep history stores active atomic descendants. A fallback runs only without saved history. Reset clears history, and the trace reports fallback, recording, and restoration.

############ Parallel history-region validation correction
Behavioral validation no longer treats a direct `<history>` child of `<parallel>` as a parallel region. Region-count, region-kind, and region-initial checks now operate only on non-history children. A legal shallow or deep history pseudostate can therefore coexist with the parallel state's state regions without producing `Parallel state ... region ... must be a state.` History pseudostates also do not inflate the minimum two-region count.

############# Stage 32 conditional executable-content simulation
The simulator now executes SCXML `<if>`, `<elseif/>`, and `<else/>` executable content against the current ECMAScript data model. Conditions are evaluated in document order, only the first matching branch runs, and an optional else branch runs when no condition matches. Branch bodies can contain nested if, foreach, assign, log, raise, send, and cancel actions. Trace output records each evaluated condition and the selected branch; expression failures stop that conditional block and are reported as simulator errors.

############## Stage 33 normative macrostep and internal-event queue
The simulator now performs transition selection as one microstep across the active configuration. Candidate transitions are deduplicated, conflicts are detected from active exit-set intersection, descendant sources preempt conflicting ancestors, and unrelated conflicts use document order. Nonconflicting transitions in separate parallel regions execute together. `<raise>` and zero-delay `<send target="#_internal">` append to a simulator-owned FIFO internal queue rather than host microtasks. Each macrostep repeatedly gives eventless transitions priority, then drains internal events, and returns control only after the configuration is stable. A 1,000-iteration guard detects runaway macrosteps.

############### Stage 34 complete entry and exit action ordering
The simulator now executes `<onentry>` for every newly entered state, including compound and parallel ancestors, in shallow-to-deep document order. `<onexit>` executes for the complete exit set in deep-to-shallow reverse document order. History is recorded before exit handlers run, transition actions execute after all exits and before any entries, and targetless transitions execute without changing configuration. Explicit `type="internal"` descendant transitions preserve their compound source, while default and explicit external descendant transitions exit and reenter that source. Parallel region entry follows document order and parallel region exit follows reverse document order.

################ Stage 35 final-state completion and done events
The simulator now detects active final-state completion at runtime. Completion of a compound state queues `done.state.<id>` on the internal event queue. A parallel state queues its completion event only after every direct non-history region is complete. Nested completion events are processed during the same macrostep. Entering a top-level final state marks the session complete, cancels pending delayed sends, clears internal work, sets `snapshot.completed`, and ignores later external or scheduled events. Completion markers are cleared when their states exit so re-entry can generate completion again.

################# Stage 36 explicit initial-transition execution
The simulator now executes executable content on explicit root and compound-state `<initial><transition>` elements. Root initial-transition actions run before the target state's `<onentry>`. For compound-state entry, the ordering is owner `<onentry>`, explicit initial-transition actions, then target child `<onentry>`, recursively through nested compound states. The compact `initial="id"` attribute continues to enter its target without synthetic transition actions. Explicit initial execution is traced with the owning scope and target, and the same behavior applies when a compound state is entered later during simulation.

################## Stage 37 system variables, event objects, and In()
The simulator now maintains an SCXML event object for each external, scheduled, internal, raised, sent, and completion event. ECMAScript expressions can read `_event.name`, `_event.type`, `_event.sendid`, `_event.origin`, `_event.origintype`, `_event.invokeid`, and `_event.data`. The reserved `_sessionid`, `_name`, and `_ioprocessors` variables are available without appearing as editable user data. `In('stateId')` evaluates against the complete active configuration, so it recognizes active atomic states and their active compound or parallel ancestors. Expression evaluation also rejects non-whitespace trailing text after the parsed expression.

################### Stage 38 state-local data models and binding
The simulator now initializes root and state-local `<datamodel>` declarations according to `scxml@binding`. The default and `early` binding initialize root data followed by every state and parallel data scope in document order before initial state entry. `late` binding initializes root data at session startup and initializes each state or parallel scope immediately before its first `<onentry>`. Late-bound scopes initialize only once, so exiting and reentering a state preserves its variables. Parallel owners and regions initialize in document order. Expression initializers can reference previously initialized variables; inline data content is preserved as text/XML. External `data@src` remains side-effect-free and is represented as undefined with an explicit simulator trace error.

#################### Stage 39 dynamic send and cancel semantics
The simulator now evaluates `eventexpr`, `targetexpr`, `typeexpr`, `delayexpr`, `idlocation`, and `sendidexpr`. Generated send IDs are assigned through `idlocation`; dynamic cancellation removes the matching pending send and emits a host cancellation effect. Send event data is constructed from `namelist`, ordered `<param>` children, or one `<content>` value. Expression content becomes the complete event payload, while inline content is preserved as text/XML. Scheduled effects carry target, processor type, payload, and send ID back into `_event` on delivery. The side-effect-free simulator supports the current SCXML session and `#_internal`; unsupported external targets and processor types are traced without performing I/O.

##################### Stage 40 done data and completion output
The simulator now evaluates `<donedata>` when a final state becomes active. Expression content becomes the complete output value, ordered parameters produce an object from `expr` or `location`, and inline content is preserved as XML/text. For a compound-state completion, the direct final child's output is attached to `_event.data` on `done.state.<id>`. Parallel completion collects available final outputs by direct region ID. A top-level final state's output is exposed as `snapshot.completionOutput` and displayed in the simulator panel after session completion. Done-data failures are traced and yield an empty object without preventing completion.

###################### Stage 41 invoked child SCXML sessions and done.invoke
The simulator now starts inline or synchronously resolved SCXML invocations after owner-state entry. Invoke IDs, idlocation, namelist, params, autoforward, child completion output, `_event.invokeid`, `done.invoke.<id>`, finalize execution, `#_parent`, and `#_<invokeid>` routing are supported. Child sessions are cancelled when their owning state exits. External `invoke@src` is supplied through the simulator's synchronous `resolveInvoke` option, keeping the core runtime independent of VS Code file I/O.

####################### Stage 42 platform error events and recovery
Simulator execution and communication failures now enqueue SCXML platform events instead of only writing trace errors. Expression, assignment, condition, foreach, done-data, cancel, and action failures produce `error.execution`; unresolved invokes, unsupported I/O processors or targets, unavailable parent routing, and external data sources produce `error.communication`. Platform events carry a readable message and structured context in `_event.data`, use `_event.type = "platform"`, and are processed through the normal internal macrostep queue so charts can recover with ordinary transitions. A recursion guard prevents failures while reporting an error from producing an infinite error-event loop, and the macrostep safety limit now reports `error.execution` rather than throwing out of the simulator.

######################## Stage 43 session router and SCXML event-processor routing
The simulator now uses a shared `ScxmlSessionRouter` for root and invoked sessions. Every session registers its `#_scxml_<sessionid>` location, direct sends can address another registered session, and delayed send effects identify their originating session. Child-session timer effects are propagated to the extension host rather than being reduced to trace messages; delivery returns through the router to the correct child, after which `done.invoke` can complete the parent. Session removal makes stale scheduled deliveries produce `error.communication`. Timer keys combine session and send IDs so equal send IDs in separate invoked sessions cannot collide.

######################### Stage 44 expanded safe ECMAScript execution
The simulator's non-eval ECMAScript backend now supports computed assignable locations such as `items[index]` and `model[field]`, creating missing member containers when required. Expression execution adds template literals, sequence expressions, safe numeric parsing, selected `Math` functions/constants, string query/transformation methods, and non-mutating array query methods. Method invocation uses an explicit allowlist and never exposes Node.js globals, `eval`, `Function`, constructors, prototype mutation, callbacks, or arbitrary host methods. Unsupported calls produce recoverable `error.execution` events. This stage narrows the gap between Acorn validation and simulator execution while preserving the extension's side-effect-free security boundary.

########################## Stage 45 safe inline and external script execution
The simulator now executes ECMAScript `<script>` actions through the existing non-eval interpreter. Inline text and CDATA scripts support expression statements, simple variable declarations, assignments and compound assignments, increment/decrement, blocks, if/else, return, and bounded array `for...of` loops. Expressions and calls retain the Stage 44 allowlists, so scripts cannot access Node.js, VS Code, constructors, prototypes, eval, Function, asynchronous APIs, or arbitrary host methods. External `script@src` is supplied synchronously through `ScxmlSimulatorOptions.resolveScript`; missing sources produce `error.communication`, while parse, statement, or execution failures produce recoverable `error.execution` events.

########################### Stage 46 shared resource resolution and xml:base
The simulator resolves `data@src`, `script@src`, and `invoke@src` through one URI-based interface. Relative references honor the document URI and inherited `xml:base`. Invoked children inherit the resolved child-file URI as their own base. The VS Code host preloads reachable local resources into a deterministic synchronous cache. Missing resources raise recoverable `error.communication` events.

############################ Stage 47 broader safe ECMAScript statement support
The non-eval interpreter now supports traditional for, while, and do-while loops; unlabeled break and continue; logical assignment; exponentiation; bitwise and shift operators; unary bitwise-not and void; and a prototype-safe own-property in operator. All loops have a 10,000-iteration limit and failures remain recoverable through error.execution.

############################# Stage 48 safe ECMAScript control-flow completion
The simulator's non-eval ECMAScript interpreter now supports switch/case/default with fallthrough, safe own-property for-in loops, throw, try/catch/finally, and delete on assignable data-model locations. Catch values remain data-only, and property enumeration and access reject `__proto__`, `prototype`, and `constructor`. Existing break, continue, return, and the 10,000-iteration loop guard apply consistently. Unsupported or unsafe behavior remains recoverable through `error.execution`.

############################## Invoke finalize event-ordering correction
`<finalize>` now executes for every event received from an invoked SCXML session, including ordinary child-to-parent sends, before transition conditions are evaluated for that event. `done.invoke` events use the same ordering path. This restores the SCXML rule that finalize updates to the parent data model are visible during event transition selection.


############################### Diagram zoom controls
The graphical editor now provides minus and plus zoom controls in the chart's upper-right corner with a live percentage display. Zoom ranges from 50% to 200% in 10% steps and is retained across webview rebuilds. Holding the middle mouse button over the chart while scrolling the wheel zooms around the pointer location. Ordinary wheel scrolling remains unchanged when the middle button is not held.

################################ Stage 49 normative entry-set computation
The simulator now computes transition entry as one combined target-set plan. Explicit targets and required ancestors are entered once, and entering any descendant of a parallel state automatically enters every uncovered sibling region and its default descendants. Multi-target transitions share one atomic entry plan, preserving shallow-to-deep document order and avoiding duplicate ancestor entry actions. Focused tests cover direct parallel descendants, multi-target fan-out, and nested parallel completion.

################################# Stage 50 normative interpreter termination
Top-level final completion now runs the SCXML interpreter-exit procedure. Completion output is captured before shutdown, then active-state onexit blocks run in deep-to-shallow reverse document order, invoked child sessions terminate recursively, pending sends from every terminated session emit cancellation effects, router registrations are removed, queues and completion markers are cleared, and the final active configuration is empty. The public terminate() path applies the same deterministic cleanup for explicit simulator shutdown and owner-state invocation cancellation.


################################## Stage 50 final-state reporting correction
Normative interpreter shutdown still exits and clears the internal active configuration, but completed snapshots now retain the top-level final state as the reported ending state. This preserves W3C test-runner and simulator UI results such as pass or fail after completion while keeping recursive shutdown, onexit execution, timer cancellation, invocation termination, and router cleanup intact. Explicit terminate() continues to report no ending state because no top-level final state was reached.


################################### Stage 51 root script initialization sequencing
Direct script children of the scxml root now execute after data-model initialization and invocation input overlay, and before the root initial transition or any state onentry action. Multiple root scripts execute in document order. Inline and externally resolved scripts use the safe ECMAScript engine, xml:base resource resolution, and recoverable platform-error paths.


#################################### Stage 52 expression-role and schema enumeration conformance
cancel@sendidexpr is now validated as an ordinary expression rather than a writable location. Root version, namespace, and binding values plus transition@type and history@type now receive explicit source-ranged enumeration diagnostics with stable schema codes.

##################################### Stage 53 explicit initial-transition target-set conformance

Explicit `<initial><transition target="...">` processing now treats `target` as an IDREFS target set rather than a single state identifier. Root and compound-state initial transitions can therefore enter a legal multi-target configuration, including orthogonal descendants of a parallel state, while preserving transition executable-content order and normative entry-set planning. Focused regression tests cover root and nested compound initial transitions and ensure every requested target becomes active.

###################################### Stage 54 foreach variable binding and inline ECMAScript data

The simulator now evaluates text-only inline `<data>` content as an ECMAScript expression. This allows W3C charts that declare arrays as element text, such as `<data id="items">[1,2,3]</data>`, to use those values in `<foreach>`. Foreach assignments continue to update existing item/index variables and now have focused coverage confirming that undeclared item/index names are created in the data model. Inline data containing child XML elements remains preserved as XML text.

####################################### Stage 55 context-sensitive initial and history transitions

Initial and history default transitions are now validated as eventless and unconditional, without transition type, and with a required target when present. Root and compound states cannot combine an `initial` attribute with a direct `<initial>` child. Explicit initial target sets may address legal descendant configurations across parallel regions but cannot leave their owning scope. The graphical editor no longer authors conditions on explicit initial transitions.

######################################## Stage 56 event-descriptor validation

Transition `event` attributes now receive complete lexical validation as whitespace-separated event descriptor lists. Concrete descriptors such as `door` and `door.open`, the global `*` wildcard, and terminal prefix wildcards such as `door.*` are accepted. Invalid characters, empty dot-separated segments, and embedded or nonterminal wildcards produce an exact source-ranged `semantic.eventDescriptor` diagnostic. Wildcard completion descriptors such as `done.state.*` are not mistaken for literal state or invocation IDs. Simulator tests preserve SCXML prefix matching, wildcard matching, and descriptor-list selection behavior.

######################################### Stage 57 empty executable-container conformance

The executable-content editor now accepts empty or self-closing `<foreach>` and `<if>` elements. This supports W3C charts that use `<foreach .../>` for iteration bindings alone. `foreach@array`, `foreach@item`, and `if@cond` remain required. Empty foreach execution performs all iterations and leaves item and optional index locations bound to the final iteration values.

########################################## Stage 58 foreach runtime-error conformance correction

ECMAScript `<foreach>` item and index attributes that are syntactically valid but not statically writable no longer prevent simulation. They remain source-ranged warnings because SCXML requires the processor to detect the invalid binding during execution. An invalid array or binding queues `error.execution`, skips the loop body, and abandons the remaining actions in the enclosing executable-content block. This supports W3C negative tests such as `item="'continue'"` while ensuring later `<raise>` actions are not executed after the failure.

### Stage 59 executable-content error abandonment

Executable-action failures now abandon the remaining actions in their enclosing block. Assignment, expression, script, send, cancel, log, conditional, and nested-action failures propagate through the ordered action list, while the generated `error.execution` platform event remains queued for normal macrostep processing. This prevents actions such as a later `<raise>` or `<assign>` from running after a failed action and aligns negative W3C tests with the existing foreach runtime-error behavior.

### Stage 60 source document-order conformance
The semantic model now restores mixed state-kind siblings from the source-preserving XML tree. Implicit initial selection, parallel entry, reverse exit, analysis, outline, and diagram rendering therefore follow the original SCXML document order.

### Stage 61 unified platform-error action abandonment

Executable-content abandonment now applies to every synchronous SCXML platform error, not only `error.execution`. Communication failures from send routing, I/O processor selection, parent routing, and external script resolution stop the remaining actions in the enclosing block while leaving `error.communication` queued for normal macrostep processing. Nested `if` and `foreach` bodies propagate the failure to their containing action list.

### Stage 62 transition-condition evaluation deduplication

Transition selection now maintains a per-pass eligibility cache keyed by source state and transition document index. When parallel atomic states search a shared ancestor, each matching transition condition is evaluated exactly once for that selection pass. Both true and false results are reused, while a later macrostep or eventless-selection pass evaluates the condition again against the current data model.

#### Stage 63 exact transition document-order selection

Runtime transition selection now compares candidates by the source state's XML document order and then by the transition's direct-child index. This removes the former 10,000-transition multiplier assumption, so document-order conflict resolution remains exact for large or generated SCXML documents without changing ordinary small-chart behavior.

##### Stage 64 ordered active-configuration reporting

Simulator snapshots now expose active atomic states in SCXML document order. Parallel configurations therefore remain deterministic even when state IDs sort differently from their XML positions. The same ordering is used by initialization and stable-configuration trace messages, aligning reported configuration order with the simulator's source-ordered entry, exit, and transition-selection behavior.

####### Stage 65 normative history default target-set entry

When no stored history exists, a history default transition now enters its complete target set with the same normative entry-set planner used by ordinary and explicit initial transitions. Multi-target fallback configurations are entered atomically, shared ancestors are entered once, and targeting a descendant of a parallel state fills every uncovered sibling region through its default configuration. Fallback executable content still runs before state entry.

######## Stage 66 normative stored-history target-set restoration

Saved shallow and deep history configurations are now restored as one target set rather than by entering each recorded state independently. This gives stored history the same normative entry planning as ordinary transitions, explicit initial transitions, and history fallback transitions. Shared ancestors are entered once, source document order is preserved, and any uncovered region of an entered parallel state receives its default configuration.

######### Stage 67 deferred invocation startup

Invocations are now queued when their owner states are entered and started only after eventless transitions and queued internal events have stabilized the active configuration. Pending invocation owners are removed when they exit, so transient states do not start child sessions, resolve resources, assign invocation IDs, or emit spurious communication errors. Immediate child output and done.invoke events continue the same macrostep before the simulator reports a stable configuration.

## Stage 68 invocation startup error classification
Invocation startup now distinguishes data-model execution failures from processor/resource communication failures and aborts before child resolution when input evaluation fails.

## W3C SCXML conformance harness (Stage 70)

Point the runner at a checked-out W3C test-suite directory or manifest. The suite itself is intentionally not bundled.

```bash
npm run test:w3c -- --suite /path/to/w3c-suite --datamodel ecmascript
npm run test:w3c -- --suite /path/to/w3c-suite --test 403 --fail-fast
npm run test:w3c -- --suite /path/to/w3c-suite --range 400-450 --output w3c-results/range.json
```

`W3C_SCXML_TESTS` can supply the suite path when `--suite` is omitted. Results are printed live and written as JSON. Exit status is `0` when no tests fail or encounter harness errors, `1` for conformance failures, and `2` for harness setup errors.

