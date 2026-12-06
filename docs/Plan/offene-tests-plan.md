# Plan: Offene Tests und Abnahmen aus abgeschlossenen Plänen

Stand: 2026-12-06. Die Ursprungspläne sind gelöscht (Git-Historie); hier stehen nur noch die offenen Tests, Gerätetests, Staging-Abnahmen und Release-Schritte. Checkliste am Ende wird gepflegt.

## Ziel

1. Offene Test-, Abnahme- und Release-Punkte sammeln, damit sie nach dem Löschen der Ursprungspläne nicht verloren gehen.
2. Je Punkt abhaken, sobald er erledigt oder bewusst verworfen ist.

## Checkliste

### benachrichtigungen (ursprünglich `docs/Plan/benachrichtigungen-plan.md`)

- [ ] Phase 7 – E2E auf Staging (Bündelung, Gewerke-Anfrage inline, Handy-Sheet, Screenshots)
- [ ] Phase 7 – Push im Headless-Chromium testen, iOS manuell
- [ ] Phase 7 – Release-Notes, Prod-Migration prüfen, VAPID-Secret für Prod

### email (ursprünglich `docs/Plan/email-plan.md`)

- [ ] Phase 6 – Secret
- [ ] Phase 7 – Tests, Screenshots, E2E, Release

### ernaehrung-allergien (ursprünglich `docs/Plan/ernaehrung-allergien-plan.md`)

- [ ] E2E-Lauf `e2e/ernaehrung.spec.ts` auf einer ruhigen Maschine (lokal blockiert)

### ernaehrung-rezepte-ui (ursprünglich `docs/Plan/ernaehrung-rezepte-ui-plan.md`)

- [ ] Phase 6 – E2E, Release, Prod-Import, Migration

### gewerke (ursprünglich `docs/Plan/gewerke-plan.md`)

- [ ] Phase 7 – E2E und Release
- [ ] Phase 10 – Portal aus Bausteinen (Teil 2 offen)
- [ ] Phase 11 – Szenenbedarf, abgelöst durch `docs/Plan/ausstattung-plan.md` (nur noch Hinweis)
- [ ] Phase 13 – E2E und Release

### inventar (ursprünglich `docs/Plan/inventar-plan.md`)

- [ ] Phase 8 – Sets und Kostümgrößen (Abgleich mit Körpermaßen)
- [ ] Phase 10 – E2E (`e2e/lager.spec.ts`) auf Staging, Staging-Abnahme und Release

### kalender-gesten (ursprünglich `docs/Plan/kalender-gesten-plan.md`)

- [ ] Gerätetest Android und iPhone (Halten gegen Kontextmenü, Scroll-Sperre beim Ziehen)

### kartenbuchung (ursprünglich `docs/Plan/kartenbuchung-plan.md`)

- [ ] Phase 8 – E2E, Staging-Abnahme, Release

### lager-merkmal-typen (ursprünglich `docs/Plan/lager-merkmal-typen-plan.md`)

- [ ] Screenshots mobil und Desktop, Staging-Abnahme und Release (zusammen mit Lager 2 und 3)

### lager-typen-projekte (ursprünglich `docs/Plan/lager-typen-projekte-plan.md`)

- [ ] Phase 9 – E2E (`lager`, `lager-tabelle`, `lager-projekte`) gegen Staging
- [ ] Phase 9 – Prod-Release

### lernmodus (ursprünglich `docs/Plan/lernmodus-plan.md`)

- [ ] Release (Prod)
- [ ] Gerätetest Halten, Wischen und Vorlesen auf iPhone und Android

### mitglieder-rechte (ursprünglich `docs/Plan/mitglieder-rechte-plan.md`)

- [ ] 1.11 – E2E-Tests und Screenshots (mobil, Tablet, Desktop, hell und dunkel), Staging, Release
- [ ] 2.5 – Rolle „regie“ als Funktion „Regie“ in der Produktionsmitgliedschaft pflegen, eigene Rolle löschen (manuell)
- [ ] 2.7 – Migrationstest auf Prod-Kopie, Staging, Release

### regie (ursprünglich `docs/Plan/regie-plan.md`)

- [ ] Release
- [ ] Prod-Test Anmeldelink mit Testkonto (Staging ohne API-Token)
- [ ] Test mit der Regie auf ihrem Handy

### skript-notizen (ursprünglich `docs/Plan/skript-notizen-plan.md`)

- [ ] Gerätetest Android und iPhone (kein Systemmenü im Notizmodus, Tippziele groß genug)

### skript-uebernahme (ursprünglich `docs/Plan/skript-uebernahme-plan.md`)

- [ ] Phase 8 – „Änderungen fürs Stück“ und E2E (80 Tage mit neuer Fassung)

### szenenspiegel (ursprünglich `docs/Plan/szenenspiegel-plan.md`)

Keine offenen Tests oder Abnahmen. Die Punkte unter „Offen / später“ sind Funktionswünsche und wurden nicht übernommen.

### termin-ansicht-probenprotokoll (ursprünglich `docs/Plan/termin-ansicht-probenprotokoll-plan.md`)

- [ ] Phase 5 – E2E (Playwright, Staging-Login), Screenshots mobil und Desktop, Release zusammen mit Terminplanung Phase 6

### termineditor-ablauf (ursprünglich `docs/Plan/termineditor-ablauf-plan.md`)

- [ ] Phase 8 – E2E mit Demo-Daten (mobil und Desktop), Staging-Abnahme, Release

### terminplanung (ursprünglich `docs/Plan/terminplanung-plan.md`)

- [ ] Phase 5b – E2E-Tests und Release (vorher Backup, Migrationen gegen Kopie der Staging-DB testen)
- [ ] Phase 6 – Ein Termin mit Bausteinen: E2E und Staging-Prüfung (Vormerken, Absage, Ansetzen)
- [ ] Phase 6 – Prod-Release zusammen mit Phase 5b

### uebergabe (ursprünglich `docs/Plan/uebergabe-plan.md`)

- [ ] Phase 5 – E2E, Screenshots mobil und Desktop, Staging, Release

### wuensche (ursprünglich `docs/Plan/wuensche-plan.md`)

- [ ] Staging-Abnahme
- [ ] Gerätetest
- [ ] Release

### wunschliste (ursprünglich `docs/Plan/wunschliste-plan.md`)

Kein Stand und keine Checkliste im Ursprungsplan; übernommen aus Schritt 5.

- [ ] Tests (Unit für Lader und Rechte), Staging-Screenshots mobil und Desktop, E2E

### testplan-produktionen-staging (ursprünglich `docs/Plan/testplan-produktionen-staging.md`)

Automatisierte Integrationstests sind vorhanden. Offen sind die manuellen Prüfabschnitte:

- [ ] Phase 0 – Vorbereitung (Staging-Sync, Testkonten A und B)
- [ ] Phase 1 – Migration
- [ ] Phase 2 – Aktive Produktion und Saisonabschluss
- [ ] Phase 3 – Ensemble und Rollen
- [ ] Phase 4 – Neue Produktion und Einladungslink
- [ ] Phase 5 – Rückkehrer
- [ ] Phase 6 – Fotoerlaubnis pro Produktion
- [ ] Phase 7 – Produktion beenden
- [ ] Phase 8 – Aufräumen (Testproduktion archivieren, Testkonto deaktivieren)
- [ ] Smoke-Test auf Staging
