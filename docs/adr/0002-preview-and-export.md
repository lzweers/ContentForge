# ADR 0002 — Vorschau und Export
Status: angenommen, v0.1.0

Vorschau und Export verwenden denselben Renderer. Die Vorschau läuft in einem iframe ohne Sandbox-Freigaben, mit restriktiver CSP und ohne JavaScript. HTTPS-Bilder werden als externe Ressourcen im Browser geladen; die Demo nutzt stattdessen eine eingebettete eigene Rasterillustration. Die Vorschau ist keine Sicherheitsfreigabe für fremde Programme. Ein späterer Custom-Code-Modus benötigt getrennte Origins und isolierte Builds.

Exportmöglichkeiten: eigenständiges HTML mit eingebettetem Stylesheet oder HTML + separates CSS. Die Demo benötigt keine Runtime, keine Datenbank und kein JavaScript. Externe Bild-URLs bleiben externe Abhängigkeiten; die vollständige Asset-Pipeline folgt später. Kein React-Export in v0.1.

## Ergänzung v0.1.1
Ankerlinks in srcdoc können relativ zur Eltern-URL aufgelöst werden und das Studio erneut im iframe laden. Die Editor-Vorschau erzeugt deshalb keine href-Attribute an Links (aria-disabled); die normalen Exportziele bleiben unverändert. Die Navigation wird im unabhängigen Export getestet.
