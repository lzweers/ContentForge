# ADR 0003 — Tree commands, local drafts and preview selection

Status: accepted for local alpha v0.2.0.

## Decision

Structural edits are pure commands in the framework-neutral document package. Destination indices are evaluated after removal; relative drop commands compensate for same-parent shifts. Each result is checked against schema v1, including unique IDs, depth, node count and container constraints. Copying a subtree allocates new IDs and remaps internal fragment links. Undo/redo stores at most 40 previous immutable documents. This is snapshot history, not a fully general command log.

The local alpha uses native HTML drag and drop in the navigator, plus accessible buttons and a target-container selector. No third-party dependencies are added. Direct manipulation inside the preview is deferred to avoid weakening sandbox isolation. Selection styles are preview-only and are generated from a validated ID.

Persistence uses a single versioned localStorage key, with hydration after mount, validation before saving, a size limit and error status. Invalid or unreadable stored data is not automatically overwritten; explicit reset or import is required to unlock it. JSON export/import is a portable project backup. History is session-local and multi-tab concurrency is not supported. No real customer data or secrets should be stored here.

## Alternatives

A database, collaborative document model, dnd-kit and incremental command log could support future multi-user workflows, but would add complexity before the single-user editing contract is proven. A same-origin iframe would make canvas click selection easier but would weaken the intentional preview security boundary. Keep an opaque, script-free sandbox in this phase.

## Verification

Node core tests cover insertion, removal, move, invalid destinations, duplicate IDs, copy remapping, history branching, import/export roundtrip and preview-only styles. Browser interactions and local storage behavior require local acceptance testing. Deleting a target does not yet rewrite outside fragment links; link diagnostics are deferred.
