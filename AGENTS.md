# Agent-Regeln für dieses Projekt

## Arbeitsverzeichnis (Pflicht)

- **Ausschließlich innerhalb dieses Projektverzeichnisses arbeiten** (`C:\Users\nklim\workspace\nwn2-chat-logs`).
- **Keine Dateien außerhalb des Projekts ablegen** – weder in `%TEMP%` / `AppData\Local\Temp` noch in `/tmp` oder System-Verzeichnisse. Das gilt für Hilfsdateien, Log-Dateien, Vergleiche und Caches.
- Wenn temporäre Dateien nötig sind (z. B. Rohtexte für Diff-/Vergleichszwecke): sie im Projekt unter `.tmp/` ablegen (gitignored) und **nach Gebrauch löschen**.
- Tool-Output, der von der Konversation gekürzt wird (truncated), darf nicht durch Umwege in externe Verzeichnisse umgangen werden – stattdessen den Output im Projektverzeichnis gezielt mit `grep`/`sed`/`diff` auswerten oder in `.tmp/` umschreiben und danach aufräumen.

## Weitere Konventions-Details

- Package-Manager: **Bun** (siehe `.agents/skills/bun-package-manager/SKILL.md`).
- ESLint ist aktuell nicht lauffähig (typescript-eslint vs. TS 7.0) – für Typechecks `bunx tsc -b` verwenden.
- Antworten auf Deutsch.
