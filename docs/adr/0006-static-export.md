# ADR 0006 – Static website bundle and reusable styles

Status: accepted for local alpha.

The existing validated document model remains schemaVersion 1; optional fields add named base classes, SEO, FAQ, optional image zoom and semantic section tags. Old drafts remain valid. No arbitrary HTML/CSS/JS is accepted. Shared classes use a namespace distinct from per-node selectors and are emitted before node-specific declarations. Explicit node styles, breakpoints and interaction rules override shared defaults.

The exporter uses the same HTML/CSS renderer as the preview. It extracts validated embedded raster data to generated paths, deduplicates identical sources and never fetches external URLs. Image signatures are checked during export, not a complete malware/content audit. Local upload decodes and re-encodes raster images in the browser. The preview remains isolated; gallery behavior exists only on exported sites, FAQ content is visible for editor selection.

ZIP32 STORE was chosen to avoid dependency changes. CRC32 and UTF-8 filenames allow standard ZIP extraction; 32 MB limit and generated safe paths. No compression (raster assets are already compressed). Browser UI uses Blob downloads. Static output has no runtime dependency; native details provides FAQ and trusted optional JS provides image zoom. The exporter reports external references and missing internal links, and uses noindex without blocking crawler access. Sitemap is emitted only with a canonical URL and without noindex. Root-level robots.txt may require deployment adjustments.

Alternatives: external ZIP dependency (revisit once dependency updates are possible), server-side export (deferred until CMS backend), arbitrary JS/CSS (deferred to an isolated developer workspace), external asset fetching (deferred for security and licensing).
