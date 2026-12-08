# ADR 0001 — Framework-neutrales Dokumentmodell
Status: angenommen, v0.1.0

Das JSON-Dokument ist die Quelle der Wahrheit. Jede Node hat eine stabile ID, einen semantischen Typ, begrenzte Eigenschaften und eine explizite Kind-Liste. React ist nur das Studio-Frontend. Der HTML/CSS-Renderer importiert keine React- oder Browser-API. Dadurch können wir denselben Kern für Vorschau, Export und später Publishing verwenden. Alternative: direkt JSX oder beliebiges HTML speichern. Abgelehnt, weil visuelle Bearbeitung, Validierung und mehrere Exportziele schwerer konsistent zu halten wären.

Die erste Version nutzt eine kleine explizite TypeScript-Laufzeitvalidierung ohne externe Abhängigkeit. Zod kann später als Schema-Implementierung eingeführt werden; das Dokumentformat bleibt gleich. CSS-Werte und URLs sind eng begrenzt. Es gibt keine freie HTML-/JS-Eingabe. Stabile CSS-Klassen werden aus Node-IDs gebildet; Deduplizierung und gemeinsame Klassen folgen in späteren Phasen.
