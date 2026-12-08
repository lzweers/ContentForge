# ADR 0005: Opt-in global design defaults

Status: accepted for v0.3.1.

Keep schema version 1 backward compatible: add optional validated `design` settings and three additional color tokens. Old documents omit `design`, so the old global defaults remain active. New documents and the updated demo opt in. Rendering uses shared CSS custom properties with global defaults before local class rules; individual base and responsive overrides therefore retain priority. No React-specific state enters the document model.

The explicit migration converts recognizable base palette values into token references and removes exact matches to selected Northline layout defaults, not arbitrary styles. It preserves other colors, custom sizes, tablet/hover/focus values, IDs, text, and nesting. Exact values cannot reveal author intent; user confirmation and undo are required. The same renderer supplies preview and standalone export, without preview code in production output. Color editing uses a draft value and a confirmation to avoid flooding undo history during slider movements.

Tradeoffs: not a full CSS class library, no arbitrary font uploads, no automatic rewriting of every custom style. Global settings influence only properties that use the design defaults or tokens. Later additions can extend the versioned schema or introduce explicit typed references for more style properties.
