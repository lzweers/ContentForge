# ContentForge v0.3.0 — Local acceptance

1. Export existing JSON draft before changing anything. Stop dev server, run updater -CheckOnly, apply. No npm install required.
2. Run npm test (67 expected), npm run typecheck, npm run lint, npm run build. Start dev only after build finishes.
3. Open overview, editor. Click a heading in website preview: navigator/inspector should select it. Click navigation repeatedly: CMS must not appear inside preview.
4. Hold mouse on a heading, move to bottom edge of adjacent text, release. Green cue before release; check tree order. Undo/redo. Try same operation in navigator; try moving a container into its descendant (reject/no change). Keyboard alternative: Hoch/Runter and Zielcontainer.
5. Choose text in palette, click In Vorschau platzieren, then a text block (after) or container padding (inside). New block selected. Cancel placement. Empty page: + Element.
6. Advanced design: change container grid columns, gap, width, typography, border and shadow. CSS tab should reflect settings. Switch style layer to Tablet or Mobil and set different values. Switch preview width and inspect result; actual iframe width is constrained by workspace. Desktop preview may be narrower than 1025px on smaller screens.
7. On an existing heading bind Textfarbe to primary. Change primary under Globale Website-Farben. Check CSS var and that bound nodes update. Explicit unbound colors remain unchanged.
8. Set button hover color and transition (base). Export standalone HTML, open independently, hover and tab-focus the button. Check export has no preview bridge, no editor attributes, and active navigation links.
9. Reload to verify localStorage, export/import JSON, verify old drafts still load. Do not Reset without backup.
10. Record actual test/build results and browser/version. Cross-iframe dragging, free CSS, class presets, inline text editing, resize handles, keyframe animations, database/auth remain future work.
