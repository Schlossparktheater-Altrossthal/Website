# Text und Text lernen

## Zweck

Mitglieder lesen ihren eigenen Text (Rolle) einer Produktion und können ihn lernen. Der
Leser für das Skript liegt im Bereich `(reader)`.

## Routen

- `/mitglieder/text` – Mein Text (Übersicht der eigenen Rolle im Skript)
- `/mitglieder/text/lernen` – Text lernen
- `/mitglieder/lernen/[showId]` – Lernansicht einer Produktion (`src/app/(reader)/mitglieder/lernen/[showId]/page.tsx`)

## Permissions

- `PRIVATE.PRODUCTION.SCRIPT.READ` (`SCRIPT_READ_PERMISSION` in `src/lib/skript/service.ts`).
  Menüpunkte „Mein Text“ und „Text lernen“ verlangen es; die Lernansicht prüft es mit
  `hasPermission` je Produktion (`showId`).

## Wichtige Komponenten

- `src/app/(reader)/mitglieder/skript/shared.tsx` – gemeinsame Bausteine des Skript-Lesers
- `src/app/(reader)/mitglieder/skript/actions.ts` – Server Actions des Skripts

Logik für das Skript liegt in `src/lib/skript/`. Die Skript-Seiten selbst (Fassungen,
Vergleich, Übersicht) sind in `docs/seiten/produktionen.md` beschrieben.
