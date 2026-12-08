# ADR 0004 — Preview bridge and style layers

Status: accepted for local alpha v0.3.0.

## Decision
The version-one document schema gains optional theme, tablet, hover, and focus maps. Existing drafts and the localStorage key are preserved. Style properties are enumerated and validated; named color references are restricted to five known CSS variables. Renderer cascade: base rules, tablet <= 1024px, mobile <= 768px, state rules. Transitions respect reduced motion. Existing grid layouts collapse on mobile unless explicitly overridden. No arbitrary CSS input or user script evaluation.

The interactive preview is opt-in. The static export and overview remain script-free. The editor iframe permits scripts but not same-origin, navigation or forms. Only a fixed renderer-owned script is admitted by CSP. The parent checks message source, opaque origin, channel, IDs and drop positions; tree commands revalidate changes. Selection uses messages instead of regenerating the iframe. A pointer threshold and hit testing replace native DnD within the iframe and navigator. Moving across iframe boundaries with native drag is not supported (failed isolated browser test); the placement mode uses a click instead. Preview links remain non-navigable. This is not a security certification or permission boundary for arbitrary code.

## Alternatives
Same-origin iframe DOM access, native cross-frame drag and arbitrary CSS were rejected for now. A full canvas overlay or general code sandbox requires separate design and testing.

## Verification
67 node tests and core TypeScript check. Isolated Chromium iframe verified with pointer interaction, selection, navigation isolation, opaque message origin, mobile font size. Full Next.js studio tests and PowerShell execution remain local acceptance items.
