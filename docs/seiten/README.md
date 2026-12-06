# Seiten-Dokumentation

Dieser Ordner beschreibt die Seiten der Website strukturiert nach Bereich. Er dient als
Orientierung für die Weiterentwicklung: Was gehört zusammen, welche Berechtigungen gelten,
welche Komponenten und Datenpfade sind beteiligt und welche bekannten Baustellen es gibt.

## Mitgliederbereich (`/mitglieder`)

| Bereich            | Datei                                          | Kurzbeschreibung                                                |
| ------------------ | ---------------------------------------------- | --------------------------------------------------------------- |
| Dashboard          | [dashboard.md](dashboard.md)                   | Übersichtsseite nach Login                                      |
| Proben             | [proben.md](proben.md)                         | Probenplanung, Terminplanung, einzelne Proben                   |
| Meine Termine      | [meine-termine.md](meine-termine.md)           | Persönliche Termine, Absagen, Sperrlisten-Verknüpfung           |
| Gewerke            | [gewerke.md](gewerke.md)                       | Meine Teams, Teams & Zuweisung, Rollenportal                    |
| Profil             | [profil.md](profil.md)                         | Eigenes Profil, Körpermaße, Fotoerlaubnisse                     |
| Sperrliste         | [sperrliste.md](sperrliste.md)                 | Nicht-Verfügbarkeiten der Ensemblemitglieder                    |
| Benachrichtigungen | [benachrichtigungen.md](benachrichtigungen.md) | Glocke und Seite: Zu erledigen, Neu, Archiv                     |
| Produktionen       | [produktionen.md](produktionen.md)             | Stücke, Stück (Ablauf/Rollen/Auftritte), Zuweisung              |
| Lager              | [lager.md](lager.md)                           | Inventar, Etiketten, Scanner, Ausgaben, Inventur, Prüfungen     |
| Karten             | [karten.md](karten.md)                         | Kartenbüro, Einlass, Karteneinstellungen, Freikarten            |
| Regie              | [regie.md](regie.md)                           | Regie-Übersicht, Wünsche, Proben, Besetzung, Szenen, Protokolle |
| Text               | [text-lernen.md](text-lernen.md)               | Mein Text, Text lernen                                          |
| Datenportal        | [datenportal.md](datenportal.md)               | Report-Builder über Teilnehmende, Allergien und Abneigungen     |
| Verwaltung         | [verwaltung.md](verwaltung.md)                 | Mitglieder-, Rollen- und Rechteverwaltung                       |
| Onboarding         | [onboarding.md](onboarding.md)                 | Aufnahme neuer Mitglieder, Talentprofile                        |
| Login              | [login.md](login.md)                           | Anmeldung über das Theater-Konto (Authentik)                    |
| Website            | [website.md](website.md)                       | Theme-/Branding-Einstellungen, Sichtbarkeit Mitglieder-Seiten   |
| Server             | [server.md](server.md)                         | Server-Einstellungen und Server-Analytics                       |
| Verpflegung        | [verpflegung.md](verpflegung.md)               | Rezepte (Wiki mit Verlauf), Allergie-Zuordnung                  |
| Finanzen           | [finanzen.md](finanzen.md)                     | Auslagen, Gewerk-Prüfung, Erstattung, Geldtöpfe                 |

## Konventionen

- **Permissions** folgen dem Schema `VISIBILITY.PAGE.CONTEXT.ACTION` (siehe `AGENTS.md`).
- **Seiten-Icons** stehen zentral in `src/config/members-navigation.ts` und werden über `membersNavIcon(href)` bezogen; die Zuordnung je Seite listet `docs/design-system.md` (Abschnitt „Seiten-Icons").
- **Design-Tokens** statt harter Farben; Details in `docs/design-system.md`.
- **Responsive Muster** (SectionNav, Header, Sidebar) sind in `AGENTS.md` unter „RESPONSIVE DESIGN PATTERNS“ festgehalten; Breakpoints/Nutzerklassen in `docs/design-system.md`, Status je Seite in `docs/responsiveness-matrix.md`.
