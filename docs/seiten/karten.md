# Karten

## Zweck

Kartenverkauf und Einlass für das Theater: Kartenbüro, Einlass an der Abendkasse,
Einstellungen für Vorstellungen und Kategorien sowie Freikarten.

## Routen

- `/mitglieder/karten` – Kartenbüro (`OfficePage`)
- `/mitglieder/karten/einlass` – Einlass und Abendkasse (`DoorPage`)
- `/mitglieder/karten/einstellungen` – Einstellungen: Allgemeines, Vorstellungen, Kategorien, Freikarten, Zugang
- `/mitglieder/freikarten` – Freikarten (`FreeTicketsPanel`)

## Permissions

Schlüssel aus `TICKET_PERMISSION_KEYS` (`src/lib/karten/constants.ts`):

- `PRIVATE.TICKETS.OFFICE` – Kartenbüro; Menüpunkt „Kartenverkauf“ verlangt zusätzlich
  `PRIVATE.TICKETS.MANAGE` und `PRIVATE.TICKETS.CHECKIN` (`alsoPermissionKeys`).
- `PRIVATE.TICKETS.MANAGE` – Kartenverkauf einrichten
- `PRIVATE.TICKETS.CHECKIN` – Einlass und Abendkasse

Freikarten: Menüpunkt mit `PRIVATE.PROFILE.OWN.VIEW` (`src/config/members-navigation.ts`).
Eine eigene Rechteprüfung auf der Seite selbst wurde nicht geprüft.

## Wichtige Komponenten

- `src/components/karten/office/office-page.tsx` – Kartenbüro
- `src/components/karten/door/door-page.tsx` – Einlass
- `src/components/karten/settings/` – Karten für Allgemeines, Vorstellungen, Kategorien,
  Freikarten und Zugang
- `src/components/karten/free-tickets/free-tickets-panel.tsx` – Freikarten
- `src/components/karten/tickets-nav.tsx` – Bereichs-Navigation

Daten-Logik liegt in `src/lib/karten/` und `src/lib/tickets/`.
