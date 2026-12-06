# Regie

## Zweck

Arbeitsbereich für die Regie einer Produktion: Übersicht, Wünsche, Proben, Besetzung,
Szenen, Ausstattung, Verfügbarkeit (mit PDF) und Protokolle. Die Regie kann auch über ein
eigenes Konto ohne Passwort arbeiten, siehe `docs/regie-zugang.md`.

## Routen

- `/mitglieder/regie` – Übersicht (Regiebuch, Wunsch-Eingabe, Verfügbarkeits-PDF)
- `/mitglieder/regie/wuensche` – Wunschbrett
- `/mitglieder/regie/proben` – Proben
- `/mitglieder/regie/besetzung` – Besetzung
- `/mitglieder/regie/szenen` – Szenen
- `/mitglieder/regie/ausstattung` – Ausstattung
- `/mitglieder/regie/verfuegbarkeit` – Verfügbarkeit
- `/mitglieder/regie/protokolle` – Protokolle
- `/mitglieder/terminplanung/regie-wuensche` – Regiewünsche in der Terminplanung

## Permissions

- `PRIVATE.PRODUCTION.DIRECTION.DASHBOARD` (`DIRECTION_PERMISSION_KEYS.dashboard` in
  `src/lib/permissions.ts`). Menüpunkt „Regie“ und die Zugriffe in `src/lib/regie/access.ts`
  (`getDirectionShows`) prüfen dieses Recht. Pfade prüft `isDirectionViewPathAllowed`
  (`src/lib/regie/paths.ts`).

## Wichtige Komponenten

- `src/components/regie/direction-ui.tsx` – Karten und Kopfzeilen der Regieseiten
- `src/components/regie/wish-board.tsx` – Wunschbrett und Wunsch-Eingabe
- `src/components/regie/binder-composer.tsx` – Regiebuch
- `src/components/regie/availability-pdf-picker.tsx` – Verfügbarkeits-PDF
- `src/app/(members)/mitglieder/regie/no-show.tsx` und `actions.ts` – Ausfälle und Aktionen

Daten und Logik liegen in `src/lib/regie/` (u. a. `availability.ts`, `wishes.ts`, `pdf.ts`).
