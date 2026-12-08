# Abnahme – ContentForge v0.5.0-alpha.8

- Vorher: v0.5.0-alpha.7. Kein npm install oder DB-Schemawechsel.
- Live-Demo in Kopfleiste und direkt im Editor öffnen; ungültige Dokumente dürfen nicht geöffnet werden.
- Vollbild aktivieren: Browser-Vollbild, wenn erlaubt, sonst Dialog über das gesamte Browserfenster. Toolbar und Rückkehr bleiben sichtbar.
- Desktop/Tablet/Mobil, interne Links, Zurück/Weiter, FAQ, Lightbox und Slideshow auch im Vollbild prüfen.
- Vollbild verlassen: Button und native Escape-Taste prüfen. Im Fallback kann Escape bei Fokus im Studio-Dialog die Ansicht verkleinern; innerhalb des isolierten iframe wird Escape nicht weitergeleitet. Sichtbarer Button bleibt verfügbar.
- Beim Wechsel zwischen Normal/Vollbild bleiben Seite, Verlauf, Gerätegröße und iframe erhalten; responsive Inhalte können sich neu umbrechen.
- Zum Editor zurückkehren, erneut öffnen, und prüfen, dass der Entwurf unverändert geblieben ist.
- npm test, npm run typecheck, npm run lint, npm run build.
