# Datenmodell Mitgliederbereich

Quelle: `prisma/schema.prisma` (PostgreSQL, Prisma). Stand: 2026-10-05, 139 Modelle, 71 Enums.
Die Feld-Referenz ab Abschnitt „Modelle im Detail“ wird aus dem Schema generiert. Bei Schemaänderungen neu erzeugen, nicht von Hand pflegen (siehe [Aktualisierung](#aktualisierung)).

> **Begriffe:** Eine _Produktion_ heißt im Code `Show`. _Gewerke_ sind `Department`.

## Inhalt

1. [Überblick](#überblick)
2. [ER-Diagramme](#er-diagramme)
3. [Rollen- und Rechtemodell](#rollen--und-rechtemodell)
4. [Besonderheiten und Legacy](#besonderheiten-und-legacy)
5. [Modelle im Detail](#modelle-im-detail)
6. [Enums](#enums)

## Überblick

`mermaid
flowchart LR
    User((User)) --- PM[ProductionMembership] --- Show((Show))
    User --- Auth[Account / Session / Rollen]
    User --- Pers[Maße, Größen, Allergien, Abneigungen, Interessen]
    Pers --- Food[FoodTaxon / FoodItem / Recipe]
    User --- Avail[Verfügbarkeit / Sperrliste]
    Show --- Stueck[Character, Scene, Casting]
    Show --- Proben[CalendarEvent, EventParticipant, Duty]
    Show --- Fin[FinancePeriod / FinanceEntry]
    Show --- Onb[Invite, Onboarding, PhotoConsent]
    Dept((Department)) --- Stueck
    Dept --- DeptX[Tasks, Events, Docs, Permissions]
    User --- Dept
`

- **`User`** ist die zentrale Person: Login, globale Rollen und persönliche Daten.
- **`Show`** ist die zentrale Klammer für alles, was eine Produktion betrifft.
- **`ProductionMembership`** verbindet User und Show (n:m) und trägt Status sowie produktionsbezogene Rollen.
- **`Department`** (Gewerk) ist produktionsunabhängig. Es hängt nur indirekt über `SceneBreakdownItem → Scene → Show` an einer Produktion.
- Ohne Fremdschlüssel zu User oder Show: Singleton-Einstellungen (`*Settings` mit festen IDs wie `"default"` bzw. `"public"`), `InventoryProduct`, `InventoryAsset`, `Ticket`, `Announcement`, `Sync*` und die `Analytics*`-Tabellen.

**Weitere Modelle** (ohne eigene Sektion in diesem Dokument; Felder siehe `prisma/schema.prisma`):

- `BoxOfficeAccess`: Kartenbüro-Zugang ohne Konto (z. B. Sekretärin): persönlicher Link, befristet, sperrbar.
- `CashCount`: Kassensturz der Abendkasse je Vorstellung: gezählt gegen erwartet (aus der Kartenbuchung).
- `CostumePart`: Kostüm = Zusammenstellung aus Teilen; ein Teil kann in mehreren Kostümen vorkommen.
- `DepartmentHandover`: „Feierabend“: Zusammenfassung der eigenen Arbeit für die Nächsten.
- `DepartmentNotice`: Angepinnter Hinweis für das ganze Gewerk, bis jemand ihn erledigt.
- `DepartmentVisit`: Letzter Besuch einer Person im Gewerk, für „Seit deinem letzten Besuch“.
- `DirectionVisit`: Letzter Besuch im Regie-Dashboard je Produktion – für „neu seit letztem Besuch“.
- `DirectionWish`: Wunsch des Regieteams an die Probenplanung, z. B. „Szene 4+5 vor dem 12.6. durchlaufen“.
- `DirectionWishMessage`: Verlauf eines Wunsches: Antworten und Statuswechsel (`status` gesetzt).
- `DirectionWishPerson`: Im Wunsch erwähnte Personen (Bezug, keine Empfänger).
- `DirectionWishScene`: Bezug eines Wunsches auf Szenen.
- `DirectionWishTarget`: Empfänger eines Wunsches (docs/seiten/dashboard.md): Planung, Gewerk, Figur oder Person, jeweils mit eigenem Status. `DirectionWish.status` fasst die Empfänger zusammen.
- `EventBlockScene`: Szenen, die ein Durchlauf abdeckt (ohne eigene Einladung – die regeln die Zielgruppen).
- `EventMedia`: Datei zu einem Termin (Probenfoto, Sprachmemo, Musik, Dokument). Die Bytes liegen im Objektspeicher (S3/RustFS) unter `storageKey`, Plan docs/Plan/probenablauf-medien-plan.md.
- `EventNoteAssignee`: Zuständig für eine Aufgabe aus dem Protokoll: genau eins von Person, Figur oder Gewerk; jede Zuständigkeit hakt für sich ab.
- `ExpenseClaim`: Auslage eines Mitglieds: Gewerk prüft sachlich, Kassenwart erstattet und bucht.
- `FreeTicketAllowance`: Abweichendes Freikarten-Kontingent einer Person.
- `InventoryProductFile`: Datei-Anhang zu einem Merkmal vom Typ `file` eines Artikeltyps. Die Metadaten stehen als `{ id, name, mime, size }` in `InventoryProduct.specs`, die Bytes liegen hier.
- `MailOutbox`: Warteschlange und Protokoll aller ausgehenden Mails. Inhalte werden nach 30 Tagen geleert, die Zeile bleibt für Status und Statistik.
- `MemberWishNote`: Interne Notiz der Verantwortlichen zu den Wünschen einer Person für eine Produktion (z. B. „im Gespräch: lieber kleinere Rolle“). Für die Person selbst nicht sichtbar.
- `ObjectCharacter`: Objekt einer Rolle (Requisite in der Hand, Kostüm der Rolle).
- `ObjectScene`: Objekt in einer Szene; `note` z. B. Position („Tisch links“) oder „bleibt stehen“.
- `PerformanceTicketing`: Kapazität und Kontingente einer Vorstellung (CalendarEvent mit kind PERFORMANCE).
- `ProductionObject`: Ausstattungsstück einer Produktion: Requisite, Bühnenbild-Element, Kostüm oder Kostümteil. Ein Objekt hängt an beliebig vielen Szenen und hat genau eine Karte im Board des zuständigen Gewerks.
- `ProductionObjectPhoto`
- `RecipeImage`: Bild zu einem Rezept – übernommen von der Quellseite oder selbst hochgeladen, immer mit Quellenangabe. Das erste Bild (sortOrder) ist das Titelbild.
- `Reservation`: Eine Buchung auf einen Namen mit einem QR-Code für alle Karten.
- `ReservationCheckIn`: Einlass-Protokoll; clientMutationId macht gepufferte Offline-Check-ins idempotent.
- `ReservationItem`
- `SceneRequirement`: Anforderung aus einer Szene (Regie/Planung); das Gewerk entscheidet im Eingang.
- `ScriptAnnotation`: Markierung oder Notiz einer Person am Skript (zunächst privat, E8). Hängt an `lineageId`, damit sie in neue Fassungen mitwandert; `versionId`/`blockId` = zuletzt bestätigter Platz.
- `ScriptBlock`: Absatz: Replik oder Anweisung. `lineageId` bleibt über Fassungen gleich (Kommentare hängen daran).
- `ScriptBlockRole`: Replik → Rolle(n); gemeinsame Repliken („Atreju/Bastian“) haben mehrere.
- `ScriptExportPreset`
- `ScriptGroupRule`: Wer gehört zu einer Gruppenrolle: ohne Szene/Absatz = Grundliste, sonst Ausnahme. Vorrang: Absatz (`lineageId`) vor Szene (`sceneKey`) vor Grundregel.
- `ScriptGroupSetRule`: Wie `ScriptGroupRule`, aber mit einer ganzen Personengruppe als Mitglied.
- `ScriptLearnCard`: Lernstand eines Abschnitts (docs/seiten/produktionen.md): Person × Rolle × Absatz-Linie × Abschnittsnummer. Felder `stability` … `lastReview` = FSRS-Zustand (ts-fsrs).
- `ScriptLearnProfile`: Persönliche Lern-Einstellungen, die geräteübergreifend gelten.
- `ScriptLearnReview`: Protokoll einer Abfrage (Grundlage für Wochenziel und Statistik).
- `ScriptPendingImport`: Hochgeladenes PDF, das der Parser (noch) nicht lesen konnte. Bleibt erhalten, bis es nach einer Parser-Anpassung erneut eingelesen oder verworfen wird.
- `ScriptReaderState`: Gespeicherte PDF-Zusammenstellung (docs/Plan/skript-auswertungen-plan.md, Phase 4): `shared` = für alle im Stück (nur Skript-Verwalter), sonst nur für die Person. Persönlicher Stand des Skript-Lesers je Person und Stück (Ansicht + eigene Rollen), damit Handy und Laptop gleich aussehen (docs/Plan/skript-ansicht-plan.md, Phase 5).
- `ScriptRole`: Rolle im Skript eines Stücks; `aliases` sind bestätigte Schreibweisen (normalisiert).
- `ScriptRoleLink`: Skript-Rolle → Stück-Rolle(n). Ersetzt die Namensgleichheit, sobald `ScriptRole.linkedAt` gesetzt ist.
- `ScriptRoleMerge`
- `ScriptRoleSet`: Benannte Personengruppe im Skript („Jugendliche“, „Händler“) – docs/Plan/gruppen-plan.md. Wird in Gruppenregeln als Ganzes gewählt und erst beim Auflösen zu ihren Rollen.
- `ScriptRoleSetMember`
- `ScriptScene`: Szene innerhalb einer Fassung (unabhängig von `Scene`).
- `ScriptSceneLink`: Skript-Szene (über `ScriptScene.sceneKey`) → Szene im Stück; `sceneId` leer = bewusst ignoriert.
- `ScriptSession`: Aufnahme beim Mitlesen (docs/Plan/skript-mitlesen-plan.md, E10–E12). `group` startet die Führung, Messpunkte schreibt der Realtime-Server; `private` zeichnet nur die eigene Stelle auf und ist nur für den Besitzer sichtbar.
- `ScriptSessionSample`: Messpunkt einer Aufnahme (~alle 5 s): Live- bzw. eigene Stelle auf der Achse (live/axis.ts).
- `ScriptVersion`: Eine Fassung des Skripts („Stand 15.6.26“), eingelesen aus dem PDF der Regie.
- `TaskActivity`: Verlauf einer Karte bzw. eines Ausstattungsstücks (docs/seiten/gewerke.md).
- `TaskChecklistItem`: Checkliste einer Karte (Fertigungsschritte).
- `TicketCategory`: Kartenart einer Produktion (Erwachsene, Kinder …), frei bearbeitbar.
- `TicketingSettings`: Kartenverkauf einer Produktion: an/aus, Haltezeit unbestätigter Buchungen, Freikarten.
- `WaitlistEntry`

## ER-Diagramme

Legende: `||--o{` 1:n, `|o--o{` optionales 1:n (FK nullable), `||--o|` 1:0..1. „UK“ = Unique-Constraint.

### Kern: User, Produktion, Mitgliedschaft, Onboarding

`mermaid
erDiagram
User ||--o{ ProductionMembership : "ist Mitglied in"
Show ||--o{ ProductionMembership : "hat Mitglieder"
User ||--o{ UserRole : "globale Rollen"
User ||--o{ UserAppRole : ""
AppRole ||--o{ UserAppRole : ""
AppRole ||--o{ AppRolePermission : ""
Permission ||--o{ AppRolePermission : ""
Permission ||--o{ DepartmentPermission : ""
User ||--o{ MemberInvite : "erstellt"
User |o--o{ MemberInvite : "persönlich für"
Show ||--o{ MemberInvite : "lädt ein zu"
MemberInvite ||--o{ MemberInviteRedemption : "eingelöst als"
User |o--o{ MemberInviteRedemption : ""
User ||--o| MemberOnboardingProfile : "Profil"
Show |o--o{ MemberOnboardingProfile : ""
MemberInvite |o--o{ MemberOnboardingProfile : ""
MemberInviteRedemption |o--o| MemberOnboardingProfile : ""
User ||--o{ ProductionOnboarding : ""
Show ||--o{ ProductionOnboarding : ""
MemberInvite |o--o{ ProductionOnboarding : ""
MemberInviteRedemption |o--o| ProductionOnboarding : ""
User ||--o{ PhotoConsent : "erteilt"
Show ||--o{ PhotoConsent : ""
User |o--o{ PhotoConsent : "genehmigt"
User ||--o{ Account : "OAuth (Authentik)"
User ||--o{ Session : ""

    User {
        string id PK
        string email UK
        Role role "Legacy-Hauptrolle"
        datetime deactivatedAt
        datetime anonymizedAt
    }
    Show {
        string id PK
        ProductionStatus status "planning|active|finished|archived"
        datetime premiereAt "T-0 der Produktionsplanung"
    }
    ProductionMembership {
        string showId FK
        string userId FK
        ProductionMembershipStatus status "invited|onboarding|active|left"
        Role_array roles "z.B. cast, tech"
    }
    MemberInvite {
        string tokenHash UK
        Role_array roles
        string showId FK
    }
    ProductionOnboarding {
        OnboardingFocus focus "acting|tech|both"
    }

`

### Stück und Gewerke

`mermaid
erDiagram
Show ||--o{ Character : "hat Figuren"
Show ||--o{ Scene : "hat Szenen"
Character ||--o{ CharacterCasting : ""
User ||--o{ CharacterCasting : "spielt"
Scene ||--o{ SceneCharacter : ""
Character ||--o{ SceneCharacter : "tritt auf in"
Scene ||--o{ SceneBreakdownItem : ""
Department ||--o{ SceneBreakdownItem : ""
User |o--o{ SceneBreakdownItem : "zuständig"
Department ||--o{ DepartmentMembership : ""
User ||--o{ DepartmentMembership : ""
Department ||--o{ DepartmentTask : ""
User ||--o{ DepartmentTask : "erstellt"
DepartmentTask ||--o{ DepartmentTaskAssignment : ""
User ||--o{ DepartmentTaskAssignment : ""
Department ||--o{ DepartmentDocument : ""
User |o--o{ DepartmentDocument : "hochgeladen"
Department ||--o{ DepartmentPermission : ""

    CharacterCasting {
        CharacterCastingType type "primary|alternate|cover|cameo"
    }
    SceneBreakdownItem {
        BreakdownStatus status "planned|in_progress|blocked|ready|done"
    }
    DepartmentMembership {
        DepartmentMembershipRole role "lead|deputy|member|guest"
    }

`

### Termine, Proben, Anwesenheit, Verfügbarkeit

`mermaid
erDiagram
Show |o--o{ CalendarEvent : ""
Department |o--o{ CalendarEvent : "Gewerk-Termin"
CalendarEvent ||--o{ EventParticipant : ""
User ||--o{ EventParticipant : "eingeladen / Zu-/Absage"
CalendarEvent ||--o{ EventResponseLog : ""
User ||--o{ EventResponseLog : "betroffen / geändert von"
CalendarEvent |o--o{ Notification : ""
Notification ||--o{ NotificationRecipient : ""
User ||--o{ NotificationRecipient : ""
User ||--o| CalendarFeed : "Kalender-Abo"
Show ||--o{ FinalRehearsalDuty : ""
User |o--o{ FinalRehearsalDuty : "Dienst / erstellt"
Show ||--o{ ShowMilestone : "Produktionsplan"
Department |o--o{ ShowMilestone : "verantwortlich"
ShowMilestone |o--o{ ShowMilestone : "Anker"
ShowMilestone ||--o{ MilestoneDependency : "von / nach"
ShowMilestone |o--o| CalendarEvent : "gespiegelter Termin"
User ||--o{ AvailabilityDay : ""
User ||--o{ AvailabilityTemplate : ""
User ||--o{ BlockedDay : "Sperrliste"
User ||--o{ Availability : "Legacy"

    CalendarEvent {
        CalendarEventKind kind "REHEARSAL|PERFORMANCE|MEETING|WORK_DAY|SOCIAL|OTHER"
        EventStatus status "DRAFT|SCHEDULED|CANCELLED"
    }
    EventParticipant {
        AttendanceStatus response "yes|no|maybe|emergency"
    }
    AvailabilityDay {
        AvailabilityKind kind "UK userId+date"
    }
    BlockedDay {
        BlockedDayKind kind "UK userId+date"
    }
    ShowMilestone {
        MilestoneKind kind "milestone|deadline|handover|review"
        MilestoneAnchor anchorType "premiere|finalRehearsalStart|milestone|fixed"
        int offsetDays
        datetime dueAt "berechnet"
    }
    MilestoneDependency {
        int lagDays "UK fromId+toId"
    }

`

Fristen im Produktionsplan rechnet `src/lib/planning/schedule.ts` (Anker + Offset, Puffer, Verzug, Zyklenprüfung); Konzept in `docs/seiten/produktionen.md`.

### Finanzen und persönliche Daten

`mermaid
erDiagram
    Show |o--o{ FinancePeriod : ""
    FinancePeriod ||--o{ FinanceEntry : ""
    FinanceFund ||--o{ FinanceEntry : "Konto / Kasse"
    FinanceCategory |o--o{ FinanceEntry : ""
    FinanceEntry ||--o{ FinanceReceipt : "Belege"
    FinanceEntry ||--o{ FinanceLog : "Statusverlauf"
    User ||--o{ FinanceEntry : "erstellt"
    User |o--o{ FinanceLog : "geändert von"
    User ||--o{ MemberMeasurement : "Maße"
    User ||--o{ MemberSize : "Größen"
    User ||--o{ DietaryRestriction : "Allergien"
    User ||--o{ DietaryAversion : "Abneigungen"
    User ||--o{ UserInterest : ""
    Interest ||--o{ UserInterest : ""
    User |o--o{ Interest : "angelegt"
    User ||--o{ MemberRolePreference : "acting/crew"
`

### Dateien, Issues, Website, Tickets, Sync

`mermaid
erDiagram
    FileLibraryFolder |o--o{ FileLibraryFolder : "parent/children"
    FileLibraryFolder ||--o{ FileLibraryItem : ""
    FileLibraryFolder ||--o{ FileLibraryFolderAccess : "ACL"
    AppRole |o--o{ FileLibraryFolderAccess : ""
    User |o--o{ FileLibraryFolder : "erstellt"
    User |o--o{ FileLibraryItem : "hochgeladen"
    User |o--o{ Issue : "erstellt / geändert"
    Issue ||--o{ IssueComment : ""
    User ||--o{ IssueComment : ""
    WebsiteTheme |o--o{ WebsiteSettings : ""
    User |o--o{ ServerSettings : "Elterneinwilligung hochgeladen"
    Ticket ||--o{ TicketScanEvent : ""
    SyncMutation |o--o{ SyncEvent : ""
    AnalyticsSession |o--o{ AnalyticsPageView : ""
    AnalyticsSession |o--o{ AnalyticsTrafficAttribution : ""
`

## Rollen- und Rechtemodell

Rollen gibt es auf drei Ebenen:

| Ebene           | Modell                                               | Geltungsbereich                                                                                       |
| --------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Global (Legacy) | `User.role` (`Role`)                                 | eine Hauptrolle pro User                                                                              |
| Global          | `UserRole` (`Role`, UK userId+role)                  | mehrere Systemrollen pro User                                                                         |
| Pro Produktion  | `ProductionMembership.roles` (`Role[]`)              | z. B. `cast`/`tech` nur in dieser Show                                                                |
| Feingranular    | `AppRole` → `AppRolePermission` → `Permission`       | frei definierbare Rollen mit Permission-Keys; `AppRole.systemRole` kann an eine `Role` gekoppelt sein |
| Gewerk          | `DepartmentMembership.role` + `DepartmentPermission` | Leitung/Mitglied im Gewerk; Permissions pro Gewerk                                                    |
| Dateiablage     | `FileLibraryFolderAccess`                            | VIEW/DOWNLOAD/UPLOAD pro Ordner, Ziel ist eine System-Rolle **oder** eine AppRole                     |

Mögliche Werte von `Role`: `member`, `cast`, `tech`, `board`, `finance`, `owner`, `admin`.

## Besonderheiten und Legacy

- **Onboarding gibt es doppelt:** `MemberOnboardingProfile` gibt es genau einmal pro User (`userId` unique), der Bezug zur Show ist optional. Das ist der ältere, globale Weg. `ProductionOnboarding` ist eindeutig pro (User, Show) und damit der produktionsbezogene Weg.
- **Einladungen:** Ein `MemberInvite` ist immer an eine Show gebunden und kann persönlich (`personalFor`) oder offen sein. Jede Einlösung erzeugt eine `MemberInviteRedemption`, die mit maximal einem Onboarding-Datensatz verknüpft ist.
- **Verfügbarkeit:** `Availability` ist Legacy (Zeitfenster mit Status). Neu sind `AvailabilityDay` (Einträge pro Tag) und `AvailabilityTemplate` (wiederkehrend). `BlockedDay` ist die Sperrliste.
- **Termine:** Proben sind `CalendarEvent` mit `kind = REHEARSAL` (seit 2026-09-26; die frühere Tabelle `Rehearsal` ist entfernt). `EventParticipant` vereint Einladung (`invited`) und Zu-/Absage (`response`); bei Terminen für ganze Gruppen (Gewerk, Produktion) gibt es Zeilen nur für Rückmeldungen. Plan: `docs/seiten/proben.md`.
- **Aufgaben:** Das frühere Modell `Task` (globale Legacy-Aufgaben) ist entfernt. Aufgaben eines Gewerks sind `DepartmentTask` mit mehreren Zuständigen.
- **Show-Bezug:** Nur optional bei `CalendarEvent` und `MemberOnboardingProfile`. Pflicht bei Character, Scene, Finance*, PhotoConsent, ProductionMembership, ProductionOnboarding, MemberInvite und FinalRehearsalDuty.
- **Mehrfachrelationen zu User** werden über benannte `@relation` unterschieden:
  - FinanceEntry: createdBy, approvedBy, memberPaidBy
  - Issue: createdBy, updatedBy
  - EventResponseLog: user, changedBy
  - FinalRehearsalDuty: assignee, createdBy
  - PhotoConsent: user, approvedBy
  - MemberInvite: createdBy, personalFor
- **Löschverhalten** (`onDelete`) steht in der Referenz unten bei jedem Relationsfeld. Grundsatz seit 2026-09-24:
  - `Cascade` nur für Daten, die der Person selbst gehören (Account, Session, Maße, Allergien, Abneigungen, Verfügbarkeit, Interessen, Mitgliedschaften).
  - `Restrict` für Fachdaten des Vereins mit Pflicht-Ersteller: `FinanceEntry.createdBy`, `MemberInvite.createdBy`, `EventResponseLog.changedBy`, `DepartmentTask.creator`, `FinalRehearsalDuty.createdBy`, `IssueComment.author`.
  - `Restrict` von `Show` auf `FinanceEntry`, `FinanceBudget` und `PhotoConsent`: Produktionen werden archiviert, nicht gelöscht.
  - `DELETE /api/members/[id]` versucht erst ein echtes Löschen. Scheitert es an einem Restrict-FK (P2003), wird das Konto per `anonymizeAccount` (`src/lib/retention.ts`) anonymisiert.
- **Singletons:** `*Settings` haben eine feste ID und damit genau eine Zeile.

## Aktualisierung

Die Abschnitte „Modelle im Detail“ und „Enums“ werden mit `scripts/gen-datamodel-doc.py` aus `prisma/schema.prisma` erzeugt:

`bash
python3 scripts/gen-datamodel-doc.py > /tmp/ref.md

# Inhalt ab "## Modelle im Detail" in docs/datenmodell.md ersetzen

`

Übersicht, Diagramme und Erläuterungen oben werden von Hand gepflegt. Neue Relationen müssen dort ergänzt werden.

## Identität, Auth & Rollen

### `User`

| Feld                              | Typ                            | Attribute / Beschreibung                                                                 |
| --------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------- |
| `id`                              | `String`                       | @id @default(cuid())                                                                     |
| `inventoryEvents`                 | → `InventoryEvent[]`           |                                                                                          |
| `inventoryDefects`                | → `InventoryDefect[]`          | @relation("InventoryDefectReporter")                                                     |
| `inventoryInspections`            | → `InventoryInspection[]`      |                                                                                          |
| `inventoryCheckouts`              | → `InventoryCheckout[]`        | @relation("InventoryCheckoutBorrower")                                                   |
| `inventoryProjectsLed`            | → `InventoryProject[]`         | @relation("InventoryProjectLead")                                                        |
| `inventoryScans`                  | → `InventoryStocktakeScan[]`   |                                                                                          |
| `firstName`                       | `String?`                      |                                                                                          |
| `lastName`                        | `String?`                      |                                                                                          |
| `name`                            | `String?`                      |                                                                                          |
| `email`                           | `String?`                      | @unique                                                                                  |
| `emailVerified`                   | `DateTime?`                    |                                                                                          |
| `role`                            | `Role` (enum)                  | @default(member)                                                                         |
| `passwordHash`                    | `String?`                      |                                                                                          |
| `createdAt`                       | `DateTime`                     | @default(now())                                                                          |
| `dateOfBirth`                     | `DateTime?`                    |                                                                                          |
| `deactivatedAt`                   | `DateTime?`                    |                                                                                          |
| `anonymizedAt`                    | `DateTime?`                    | Gesetzt, wenn personenbezogene Daten nach Ablauf der Aufbewahrungsfrist entfernt wurden. |
| `sessionVersion`                  | `Int`                          | @default(0)                                                                              |
| `onboardingCompletedAt`           | `DateTime?`                    |                                                                                          |
| `onboardingUpdatedAt`             | `DateTime?`                    |                                                                                          |
| `avatarSource`                    | `AvatarSource` (enum)          | @default(GRAVATAR)                                                                       |
| `avatarImage`                     | `Bytes?`                       |                                                                                          |
| `avatarImageMime`                 | `String?`                      |                                                                                          |
| `avatarImageUpdatedAt`            | `DateTime?`                    |                                                                                          |
| `payoutMethod`                    | `PayoutMethod` (enum)          | @default(BANK_TRANSFER)                                                                  |
| `payoutAccountHolder`             | `String?`                      |                                                                                          |
| `payoutIban`                      | `String?`                      |                                                                                          |
| `payoutBankName`                  | `String?`                      |                                                                                          |
| `payoutPaypalHandle`              | `String?`                      |                                                                                          |
| `payoutNote`                      | `String?`                      |                                                                                          |
| `accounts`                        | → `Account[]`                  |                                                                                          |
| `sessions`                        | → `Session[]`                  |                                                                                          |
| `eventParticipations`             | → `EventParticipant[]`         |                                                                                          |
| `availability`                    | → `Availability[]`             |                                                                                          |
| `eventNotesWritten`               | → `EventNote[]`                | @relation("EventNoteAuthor")                                                             |
| `eventTasksAssigned`              | → `EventNote[]`                | @relation("EventNoteAssignee")                                                           |
| `availabilityDays`                | → `AvailabilityDay[]`          | New availability relations                                                               |
| `availabilityTemplates`           | → `AvailabilityTemplate[]`     |                                                                                          |
| `attendanceLogsAuthored`          | → `EventResponseLog[]`         | @relation("AttendanceLogAuthor")                                                         |
| `attendanceLogsTarget`            | → `EventResponseLog[]`         | @relation("AttendanceLogTarget")                                                         |
| `dietaryRestrictions`             | → `DietaryRestriction[]`       |                                                                                          |
| `dietaryAversions`                | → `DietaryAversion[]`          |                                                                                          |
| `foodTaxonAliases`                | → `FoodTaxonAlias[]`           |                                                                                          |
| `foodItemsCreated`                | → `FoodItem[]`                 | @relation("FoodItemCreatedBy")                                                           |
| `recipesCreated`                  | → `Recipe[]`                   | @relation("RecipeCreatedBy")                                                             |
| `recipesUpdated`                  | → `Recipe[]`                   | @relation("RecipeUpdatedBy")                                                             |
| `recipeRevisions`                 | → `RecipeRevision[]`           | @relation("RecipeRevisionEditedBy")                                                      |
| `recipeRatings`                   | → `RecipeRating[]`             |                                                                                          |
| `recipeComments`                  | → `RecipeComment[]`            |                                                                                          |
| `measurements`                    | → `MemberMeasurement[]`        |                                                                                          |
| `sizes`                           | → `MemberSize[]`               |                                                                                          |
| `roles`                           | → `UserRole[]`                 |                                                                                          |
| `notifications`                   | → `NotificationRecipient[]`    |                                                                                          |
| `pushSubscriptions`               | → `PushSubscription[]`         |                                                                                          |
| `notificationPreferences`         | → `NotificationPreference[]`   |                                                                                          |
| `notificationSettings`            | → `NotificationSettings?`      |                                                                                          |
| `eventReminderDispatches`         | → `EventReminderDispatch[]`    |                                                                                          |
| `blockedDays`                     | → `BlockedDay[]`               |                                                                                          |
| `calendarFeed`                    | → `CalendarFeed?`              |                                                                                          |
| `appRoles`                        | → `UserAppRole[]`              |                                                                                          |
| `photoConsents`                   | → `PhotoConsent[]`             |                                                                                          |
| `productionOnboardings`           | → `ProductionOnboarding[]`     |                                                                                          |
| `approvedPhotoConsents`           | → `PhotoConsent[]`             | @relation("PhotoConsentApprover")                                                        |
| `photoConsentVersions`            | → `PhotoConsentVersion[]`      | @relation("PhotoConsentVersionSubmitter")                                                |
| `departmentMemberships`           | → `DepartmentMembership[]`     |                                                                                          |
| `departmentTaskAssignments`       | → `DepartmentTaskAssignment[]` |                                                                                          |
| `departmentTasksCreated`          | → `DepartmentTask[]`           | @relation("DepartmentTaskCreator")                                                       |
| `milestonesDone`                  | → `ShowMilestone[]`            | @relation("ShowMilestoneDoneBy")                                                         |
| `planTemplates`                   | → `PlanTemplate[]`             | @relation("PlanTemplateCreatedBy")                                                       |
| `departmentMembershipsAssigned`   | → `DepartmentMembership[]`     | @relation("DepartmentMembershipAssignedBy")                                              |
| `departmentTaskComments`          | → `DepartmentTaskComment[]`    | @relation("DepartmentTaskCommentAuthor")                                                 |
| `calendarEventsCreated`           | → `CalendarEvent[]`            |                                                                                          |
| `departmentDocumentsUploaded`     | → `DepartmentDocument[]`       |                                                                                          |
| `characterCastings`               | → `CharacterCasting[]`         |                                                                                          |
| `breakdownAssignments`            | → `SceneBreakdownItem[]`       | @relation("BreakdownAssignee")                                                           |
| `inviteLinksCreated`              | → `MemberInvite[]`             | @relation("MemberInvitesCreated")                                                        |
| `personalInvites`                 | → `MemberInvite[]`             | @relation("MemberInvitesPersonal")                                                       |
| `inviteRedemptions`               | → `MemberInviteRedemption[]`   |                                                                                          |
| `onboardingProfile`               | → `MemberOnboardingProfile?`   |                                                                                          |
| `interests`                       | → `UserInterest[]`             |                                                                                          |
| `rolePreferences`                 | → `MemberRolePreference[]`     |                                                                                          |
| `noticeDismissals`                | → `UserNoticeDismissal[]`      |                                                                                          |
| `productionMemberships`           | → `ProductionMembership[]`     |                                                                                          |
| `interestsAuthored`               | → `Interest[]`                 | @relation("InterestCreatedBy")                                                           |
| `issuesCreated`                   | → `Issue[]`                    | @relation("IssueCreatedBy")                                                              |
| `issuesUpdated`                   | → `Issue[]`                    | @relation("IssueUpdatedBy")                                                              |
| `issueComments`                   | → `IssueComment[]`             | @relation("IssueCommentAuthor")                                                          |
| `financeEntriesCreated`           | → `FinanceEntry[]`             | @relation("FinanceEntryCreatedBy")                                                       |
| `financeLogsAuthored`             | → `FinanceLog[]`               | @relation("FinanceLogChangedBy")                                                         |
| `finalRehearsalDutiesAssigned`    | → `FinalRehearsalDuty[]`       | @relation("FinalRehearsalDutyAssignee")                                                  |
| `finalRehearsalDutiesCreated`     | → `FinalRehearsalDuty[]`       | @relation("FinalRehearsalDutyCreatedBy")                                                 |
| `fileLibraryFoldersCreated`       | → `FileLibraryFolder[]`        | @relation("FileLibraryFoldersCreated")                                                   |
| `fileLibraryItemsUploaded`        | → `FileLibraryItem[]`          | @relation("FileLibraryItemsUploaded")                                                    |
| `parentalConsentTemplatesUpdated` | → `ServerSettings[]`           | @relation("ServerSettingsParentalConsentUploader")                                       |
| `dataPortalAuditLogs`             | → `DataPortalAuditLog[]`       |                                                                                          |

### `Account`

| Feld                | Typ       | Attribute / Beschreibung                                         |
| ------------------- | --------- | ---------------------------------------------------------------- |
| `id`                | `String`  | @id @default(cuid())                                             |
| `userId`            | `String`  |                                                                  |
| `type`              | `String`  |                                                                  |
| `provider`          | `String`  |                                                                  |
| `providerAccountId` | `String`  |                                                                  |
| `refresh_token`     | `String?` |                                                                  |
| `access_token`      | `String?` |                                                                  |
| `expires_at`        | `Int?`    |                                                                  |
| `token_type`        | `String?` |                                                                  |
| `scope`             | `String?` |                                                                  |
| `id_token`          | `String?` |                                                                  |
| `session_state`     | `String?` |                                                                  |
| `user`              | → `User`  | @relation(fields: [userId], references: [id], onDelete: Cascade) |

- `@@unique([provider, providerAccountId])`

### `Session`

| Feld           | Typ        | Attribute / Beschreibung                                         |
| -------------- | ---------- | ---------------------------------------------------------------- |
| `id`           | `String`   | @id @default(cuid())                                             |
| `sessionToken` | `String`   | @unique                                                          |
| `userId`       | `String`   |                                                                  |
| `expires`      | `DateTime` |                                                                  |
| `user`         | → `User`   | @relation(fields: [userId], references: [id], onDelete: Cascade) |

### `VerificationToken`

| Feld         | Typ        | Attribute / Beschreibung |
| ------------ | ---------- | ------------------------ |
| `identifier` | `String`   |                          |
| `token`      | `String`   | @unique                  |
| `expires`    | `DateTime` |                          |

- `@@unique([identifier, token])`

### `OwnerSetupToken`

| Feld         | Typ         | Attribute / Beschreibung |
| ------------ | ----------- | ------------------------ |
| `id`         | `String`    | @id @default(cuid())     |
| `tokenHash`  | `String`    | @unique                  |
| `createdAt`  | `DateTime`  | @default(now())          |
| `consumedAt` | `DateTime?` |                          |

### `UserRole`

| Feld     | Typ           | Attribute / Beschreibung                                         |
| -------- | ------------- | ---------------------------------------------------------------- |
| `id`     | `String`      | @id @default(cuid())                                             |
| `userId` | `String`      |                                                                  |
| `role`   | `Role` (enum) |                                                                  |
| `user`   | → `User`      | @relation(fields: [userId], references: [id], onDelete: Cascade) |

- `@@unique([userId, role])`

### `AppRole`

| Feld                  | Typ                           | Attribute / Beschreibung |
| --------------------- | ----------------------------- | ------------------------ |
| `id`                  | `String`                      | @id @default(cuid())     |
| `name`                | `String`                      | @unique                  |
| `isSystem`            | `Boolean`                     | @default(false)          |
| `systemRole`          | `Role?` (enum)                |                          |
| `sortIndex`           | `Int`                         | @default(0)              |
| `grants`              | → `AppRolePermission[]`       |                          |
| `users`               | → `UserAppRole[]`             |                          |
| `fileLibraryAccesses` | → `FileLibraryFolderAccess[]` |                          |

### `Permission`

> Permission system (matrix)

| Feld               | Typ                        | Attribute / Beschreibung |
| ------------------ | -------------------------- | ------------------------ |
| `id`               | `String`                   | @id @default(cuid())     |
| `key`              | `String`                   | @unique                  |
| `label`            | `String?`                  |                          |
| `description`      | `String?`                  |                          |
| `grants`           | → `AppRolePermission[]`    |                          |
| `departmentGrants` | → `DepartmentPermission[]` |                          |
| `templateGrants`   | → `TemplatePermission[]`   |                          |

### `AppRolePermission`

| Feld           | Typ            | Attribute / Beschreibung                                               |
| -------------- | -------------- | ---------------------------------------------------------------------- |
| `id`           | `String`       | @id @default(cuid())                                                   |
| `roleId`       | `String`       |                                                                        |
| `permissionId` | `String`       |                                                                        |
| `role`         | → `AppRole`    | @relation(fields: [roleId], references: [id], onDelete: Cascade)       |
| `permission`   | → `Permission` | @relation(fields: [permissionId], references: [id], onDelete: Cascade) |

- `@@unique([roleId, permissionId])`

### `UserAppRole`

| Feld     | Typ         | Attribute / Beschreibung                                         |
| -------- | ----------- | ---------------------------------------------------------------- |
| `id`     | `String`    | @id @default(cuid())                                             |
| `userId` | `String`    |                                                                  |
| `roleId` | `String`    |                                                                  |
| `user`   | → `User`    | @relation(fields: [userId], references: [id], onDelete: Cascade) |
| `role`   | → `AppRole` | @relation(fields: [roleId], references: [id], onDelete: Cascade) |

- `@@unique([userId, roleId])`

## Produktionen & Mitgliedschaft

### `Show`

| Feld                      | Typ                           | Attribute / Beschreibung                                        |
| ------------------------- | ----------------------------- | --------------------------------------------------------------- |
| `id`                      | `String`                      | @id @default(cuid())                                            |
| `inventoryCheckouts`      | → `InventoryCheckout[]`       |                                                                 |
| `inventoryProjects`       | → `InventoryProject[]`        |                                                                 |
| `year`                    | `Int`                         |                                                                 |
| `title`                   | `String?`                     |                                                                 |
| `synopsis`                | `String?`                     |                                                                 |
| `dates`                   | `Json`                        |                                                                 |
| `posterUrl`               | `String?`                     |                                                                 |
| `revealedAt`              | `DateTime?`                   |                                                                 |
| `finalRehearsalWeekStart` | `DateTime?`                   |                                                                 |
| `finalRehearsalWeekEnd`   | `DateTime?`                   |                                                                 |
| `premiereAt`              | `DateTime?`                   | T−0-Anker der Produktionsplanung (docs/seiten/produktionen.md). |
| `meta`                    | `Json?`                       |                                                                 |
| `status`                  | `ProductionStatus` (enum)     | @default(planning)                                              |
| `statusChangedAt`         | `DateTime?`                   |                                                                 |
| `archivedAt`              | `DateTime?`                   |                                                                 |
| `financePeriod`           | → `FinancePeriod?`            |                                                                 |
| `characters`              | → `Character[]`               |                                                                 |
| `scenes`                  | → `Scene[]`                   |                                                                 |
| `acts`                    | → `ShowAct[]`                 |                                                                 |
| `finalRehearsalDuties`    | → `FinalRehearsalDuty[]`      |                                                                 |
| `memberships`             | → `ProductionMembership[]`    |                                                                 |
| `photoConsents`           | → `PhotoConsent[]`            |                                                                 |
| `photoConsentPurposes`    | → `PhotoConsentPurpose[]`     |                                                                 |
| `productionOnboardings`   | → `ProductionOnboarding[]`    |                                                                 |
| `calendarEvents`          | → `CalendarEvent[]`           |                                                                 |
| `memberRolePreferences`   | → `MemberRolePreference[]`    |                                                                 |
| `departments`             | → `Department[]`              |                                                                 |
| `onboardingProfiles`      | → `MemberOnboardingProfile[]` |                                                                 |
| `invites`                 | → `MemberInvite[]`            |                                                                 |
| `milestones`              | → `ShowMilestone[]`           |                                                                 |

### `ProductionMembership`

| Feld       | Typ                                 | Attribute / Beschreibung                                                                |
| ---------- | ----------------------------------- | --------------------------------------------------------------------------------------- |
| `id`       | `String`                            | @id @default(cuid())                                                                    |
| `showId`   | `String`                            |                                                                                         |
| `userId`   | `String`                            |                                                                                         |
| `joinedAt` | `DateTime`                          | @default(now())                                                                         |
| `leftAt`   | `DateTime?`                         |                                                                                         |
| `status`   | `ProductionMembershipStatus` (enum) | @default(active)                                                                        |
| `roles`    | `Role[]` (enum)                     | @default([]) Produktionsbezogene Rollen (z. B. cast, tech); werden von Admins vergeben. |
| `function` | `String?`                           |                                                                                         |
| `show`     | → `Show`                            | @relation(fields: [showId], references: [id], onDelete: Cascade)                        |
| `user`     | → `User`                            | @relation(fields: [userId], references: [id], onDelete: Cascade)                        |

- `@@unique([showId, userId])`
- `@@index([userId, leftAt])`
- `@@index([showId, leftAt])`
- `@@index([showId, status])`

### `MemberInvite`

| Feld                    | Typ                           | Attribute / Beschreibung                                                                             |
| ----------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------- |
| `id`                    | `String`                      | @id @default(cuid())                                                                                 |
| `tokenHash`             | `String`                      | @unique                                                                                              |
| `label`                 | `String?`                     |                                                                                                      |
| `note`                  | `String?`                     |                                                                                                      |
| `createdAt`             | `DateTime`                    | @default(now())                                                                                      |
| `expiresAt`             | `DateTime?`                   |                                                                                                      |
| `maxUses`               | `Int?`                        |                                                                                                      |
| `usageCount`            | `Int`                         | @default(0)                                                                                          |
| `roles`                 | `Role[]` (enum)               |                                                                                                      |
| `isDisabled`            | `Boolean`                     | @default(false)                                                                                      |
| `createdById`           | `String`                      |                                                                                                      |
| `showId`                | `String`                      |                                                                                                      |
| `personalForUserId`     | `String?`                     | Persönliche Rückkehr-Einladung: nur dieses Konto darf den Link nutzen.                               |
| `createdBy`             | → `User`                      | @relation("MemberInvitesCreated", fields: [createdById], references: [id], onDelete: Restrict)       |
| `personalFor`           | → `User?`                     | @relation("MemberInvitesPersonal", fields: [personalForUserId], references: [id], onDelete: SetNull) |
| `redemptions`           | → `MemberInviteRedemption[]`  |                                                                                                      |
| `onboardings`           | → `MemberOnboardingProfile[]` |                                                                                                      |
| `productionOnboardings` | → `ProductionOnboarding[]`    |                                                                                                      |
| `show`                  | → `Show`                      | @relation(fields: [showId], references: [id], onDelete: Cascade)                                     |

- `@@index([personalForUserId])`

### `MemberInviteRedemption`

| Feld                    | Typ                          | Attribute / Beschreibung                                           |
| ----------------------- | ---------------------------- | ------------------------------------------------------------------ |
| `id`                    | `String`                     | @id @default(cuid())                                               |
| `inviteId`              | `String`                     |                                                                    |
| `sessionToken`          | `String`                     | @unique                                                            |
| `email`                 | `String?`                    |                                                                    |
| `userId`                | `String?`                    |                                                                    |
| `createdAt`             | `DateTime`                   | @default(now())                                                    |
| `completedAt`           | `DateTime?`                  |                                                                    |
| `payload`               | `Json?`                      |                                                                    |
| `whatsappLinkVisitedAt` | `DateTime?`                  |                                                                    |
| `invite`                | → `MemberInvite`             | @relation(fields: [inviteId], references: [id], onDelete: Cascade) |
| `user`                  | → `User?`                    | @relation(fields: [userId], references: [id], onDelete: SetNull)   |
| `profile`               | → `MemberOnboardingProfile?` | @relation("OnboardingProfileRedemption")                           |
| `productionOnboarding`  | → `ProductionOnboarding?`    |                                                                    |

- `@@index([inviteId])`

### `MemberOnboardingProfile`

| Feld                          | Typ                         | Attribute / Beschreibung                                                                              |
| ----------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------- |
| `id`                          | `String`                    | @id @default(cuid())                                                                                  |
| `userId`                      | `String`                    | @unique                                                                                               |
| `inviteId`                    | `String?`                   |                                                                                                       |
| `redemptionId`                | `String?`                   | @unique                                                                                               |
| `showId`                      | `String?`                   |                                                                                                       |
| `focus`                       | `OnboardingFocus` (enum)    |                                                                                                       |
| `educationCategory`           | `String?`                   |                                                                                                       |
| `educationSchoolName`         | `String?`                   |                                                                                                       |
| `educationClassName`          | `String?`                   |                                                                                                       |
| `educationWorkDescription`    | `String?`                   |                                                                                                       |
| `educationUniversityName`     | `String?`                   |                                                                                                       |
| `educationOtherDescription`   | `String?`                   |                                                                                                       |
| `background`                  | `String?`                   | @deprecated Use educationCategory and the structured education fields instead.                        |
| `backgroundClass`             | `String?`                   | @deprecated Use educationCategory and the structured education fields instead.                        |
| `notes`                       | `String?`                   |                                                                                                       |
| `gender`                      | `String?`                   |                                                                                                       |
| `memberSinceYear`             | `Int?`                      |                                                                                                       |
| `dietaryPreference`           | `String?`                   |                                                                                                       |
| `dietaryPreferenceVariant`    | `String?`                   |                                                                                                       |
| `dietaryPreferenceStrictness` | `String?`                   |                                                                                                       |
| `whatsappLinkVisitedAt`       | `DateTime?`                 |                                                                                                       |
| `createdAt`                   | `DateTime`                  | @default(now())                                                                                       |
| `updatedAt`                   | `DateTime`                  | @updatedAt                                                                                            |
| `user`                        | → `User`                    | @relation(fields: [userId], references: [id], onDelete: Cascade)                                      |
| `invite`                      | → `MemberInvite?`           | @relation(fields: [inviteId], references: [id], onDelete: SetNull)                                    |
| `redemption`                  | → `MemberInviteRedemption?` | @relation("OnboardingProfileRedemption", fields: [redemptionId], references: [id], onDelete: SetNull) |
| `show`                        | → `Show?`                   | @relation(fields: [showId], references: [id], onDelete: SetNull)                                      |

- `@@index([inviteId])`

### `ProductionOnboarding`

> Onboarding einer Person für eine Produktion. Das MemberOnboardingProfile bleibt der aktuelle Stand (Vorausfüllen), hier stehen die Angaben, die für diese Produktion galten.

| Feld                    | Typ                         | Attribute / Beschreibung                                                                      |
| ----------------------- | --------------------------- | --------------------------------------------------------------------------------------------- |
| `id`                    | `String`                    | @id @default(cuid())                                                                          |
| `userId`                | `String`                    |                                                                                               |
| `showId`                | `String`                    |                                                                                               |
| `inviteId`              | `String?`                   |                                                                                               |
| `redemptionId`          | `String?`                   | @unique                                                                                       |
| `focus`                 | `OnboardingFocus` (enum)    |                                                                                               |
| `profileSnapshot`       | `Json?`                     | Bestätigte Profildaten zum Zeitpunkt des Onboardings (Ernährung, Allergien, Rollenwünsche …). |
| `notes`                 | `String?`                   | Hinweise ans Team für diese Produktion.                                                       |
| `whatsappLinkVisitedAt` | `DateTime?`                 |                                                                                               |
| `isReturning`           | `Boolean`                   | @default(false)                                                                               |
| `completedAt`           | `DateTime?`                 |                                                                                               |
| `createdAt`             | `DateTime`                  | @default(now())                                                                               |
| `updatedAt`             | `DateTime`                  | @updatedAt                                                                                    |
| `user`                  | → `User`                    | @relation(fields: [userId], references: [id], onDelete: Cascade)                              |
| `show`                  | → `Show`                    | @relation(fields: [showId], references: [id], onDelete: Cascade)                              |
| `invite`                | → `MemberInvite?`           | @relation(fields: [inviteId], references: [id], onDelete: SetNull)                            |
| `redemption`            | → `MemberInviteRedemption?` | @relation(fields: [redemptionId], references: [id], onDelete: SetNull)                        |

- `@@unique([userId, showId])`
- `@@index([showId, completedAt])`
- `@@index([inviteId])`

### `PhotoConsent`

> Fotoerlaubnis gilt pro Produktion und muss für jede Produktion neu erteilt werden.

| Feld                  | Typ                         | Attribute / Beschreibung                                                    |
| --------------------- | --------------------------- | --------------------------------------------------------------------------- |
| `id`                  | `String`                    | @id @default(cuid())                                                        |
| `userId`              | `String`                    |                                                                             |
| `showId`              | `String`                    |                                                                             |
| `revokedAt`           | `DateTime?`                 |                                                                             |
| `status`              | `PhotoConsentStatus` (enum) | @default(pending)                                                           |
| `level`               | `PhotoConsentLevel?` (enum) | null = Altbestand ohne erfasste Stufe („Stufe unbekannt“)                   |
| `createdAt`           | `DateTime`                  | @default(now())                                                             |
| `updatedAt`           | `DateTime`                  | @updatedAt                                                                  |
| `approvedAt`          | `DateTime?`                 |                                                                             |
| `approvedById`        | `String?`                   |                                                                             |
| `rejectionReason`     | `String?`                   |                                                                             |
| `exclusionNote`       | `String?`                   | @db.Text                                                                    |
| `documentName`        | `String?`                   |                                                                             |
| `documentMime`        | `String?`                   |                                                                             |
| `documentSize`        | `Int?`                      |                                                                             |
| `documentUploadedAt`  | `DateTime?`                 |                                                                             |
| `documentData`        | `Bytes?`                    |                                                                             |
| `signatureVersion`    | `String?`                   |                                                                             |
| `signatureCapturedAt` | `DateTime?`                 |                                                                             |
| `signaturePayload`    | `Json?`                     |                                                                             |
| `user`                | → `User`                    | @relation(fields: [userId], references: [id], onDelete: Cascade)            |
| `show`                | → `Show`                    | @relation(fields: [showId], references: [id], onDelete: Restrict)           |
| `approvedBy`          | → `User?`                   | @relation("PhotoConsentApprover", fields: [approvedById], references: [id]) |
| `choices`             | → `PhotoConsentChoice[]`    |                                                                             |
| `versions`            | → `PhotoConsentVersion[]`   |                                                                             |

- `@@unique([userId, showId])`
- `@@index([showId, status])`

### `PhotoConsentPurpose`

> Ankreuzbarer Verwendungszweck der Fotoerlaubnis, pro Produktion pflegbar.

| Feld          | Typ                                  | Attribute / Beschreibung                                         |
| ------------- | ------------------------------------ | ---------------------------------------------------------------- |
| `id`          | `String`                             | @id @default(cuid())                                             |
| `showId`      | `String`                             |                                                                  |
| `code`        | `String`                             |                                                                  |
| `label`       | `String`                             |                                                                  |
| `description` | `String?`                            |                                                                  |
| `sortOrder`   | `Int`                                | @default(0)                                                      |
| `appliesTo`   | `PhotoConsentPurposeAudience` (enum) | @default(both)                                                   |
| `isRefusal`   | `Boolean`                            | @default(false)                                                  |
| `isActive`    | `Boolean`                            | @default(true)                                                   |
| `createdAt`   | `DateTime`                           | @default(now())                                                  |
| `updatedAt`   | `DateTime`                           | @updatedAt                                                       |
| `show`        | → `Show`                             | @relation(fields: [showId], references: [id], onDelete: Cascade) |
| `choices`     | → `PhotoConsentChoice[]`             |                                                                  |

- `@@unique([showId, code])`
- `@@index([showId, sortOrder])`

### `PhotoConsentChoice`

> Angekreuzte bzw. nicht angekreuzte Zwecke des aktuellen Stands einer Fotoerlaubnis.

| Feld        | Typ                     | Attribute / Beschreibung                                            |
| ----------- | ----------------------- | ------------------------------------------------------------------- |
| `id`        | `String`                | @id @default(cuid())                                                |
| `consentId` | `String`                |                                                                     |
| `purposeId` | `String`                |                                                                     |
| `chosen`    | `Boolean`               | @default(false)                                                     |
| `consent`   | → `PhotoConsent`        | @relation(fields: [consentId], references: [id], onDelete: Cascade) |
| `purpose`   | → `PhotoConsentPurpose` | @relation(fields: [purposeId], references: [id], onDelete: Cascade) |

- `@@unique([consentId, purposeId])`
- `@@index([consentId])`

### `PhotoConsentVersion`

> Unveränderliche Version einer Fotoerlaubnis (Nachweis und Auswahl je Einreichung).

| Feld                  | Typ                         | Attribute / Beschreibung                                                             |
| --------------------- | --------------------------- | ------------------------------------------------------------------------------------ |
| `id`                  | `String`                    | @id @default(cuid())                                                                 |
| `consentId`           | `String`                    |                                                                                      |
| `version`             | `Int`                       |                                                                                      |
| `status`              | `PhotoConsentStatus` (enum) |                                                                                      |
| `level`               | `PhotoConsentLevel?` (enum) |                                                                                      |
| `purposesSnapshot`    | `Json?`                     |                                                                                      |
| `exclusionNote`       | `String?`                   | @db.Text                                                                             |
| `documentName`        | `String?`                   |                                                                                      |
| `documentMime`        | `String?`                   |                                                                                      |
| `documentSize`        | `Int?`                      |                                                                                      |
| `documentUploadedAt`  | `DateTime?`                 |                                                                                      |
| `documentData`        | `Bytes?`                    |                                                                                      |
| `signatureVersion`    | `String?`                   |                                                                                      |
| `signatureCapturedAt` | `DateTime?`                 |                                                                                      |
| `signaturePayload`    | `Json?`                     |                                                                                      |
| `submittedById`       | `String?`                   |                                                                                      |
| `submittedAt`         | `DateTime`                  | @default(now())                                                                      |
| `source`              | `String`                    | @default("member")                                                                   |
| `consent`             | → `PhotoConsent`            | @relation(fields: [consentId], references: [id], onDelete: Cascade)                  |
| `submittedBy`         | → `User?`                   | @relation("PhotoConsentVersionSubmitter", fields: [submittedById], references: [id]) |

- `@@unique([consentId, version])`
- `@@index([consentId])`

## Stück: Figuren, Szenen, Besetzung

### `Character`

| Feld                 | Typ                    | Attribute / Beschreibung                                         |
| -------------------- | ---------------------- | ---------------------------------------------------------------- |
| `id`                 | `String`               | @id @default(cuid())                                             |
| `showId`             | `String`               |                                                                  |
| `name`               | `String`               |                                                                  |
| `shortName`          | `String?`              |                                                                  |
| `rolePreferenceCode` | `String?`              |                                                                  |
| `description`        | `String?`              |                                                                  |
| `notes`              | `String?`              |                                                                  |
| `color`              | `String?`              |                                                                  |
| `order`              | `Int`                  | @default(0)                                                      |
| `createdAt`          | `DateTime`             | @default(now())                                                  |
| `updatedAt`          | `DateTime`             | @updatedAt                                                       |
| `show`               | → `Show`               | @relation(fields: [showId], references: [id], onDelete: Cascade) |
| `castings`           | → `CharacterCasting[]` |                                                                  |
| `sceneAppearances`   | → `SceneCharacter[]`   |                                                                  |
| `eventTasks`         | → `EventNote[]`        |                                                                  |

- `@@index([showId, order])`

### `CharacterCasting`

| Feld          | Typ                           | Attribute / Beschreibung                                              |
| ------------- | ----------------------------- | --------------------------------------------------------------------- |
| `id`          | `String`                      | @id @default(cuid())                                                  |
| `characterId` | `String`                      |                                                                       |
| `userId`      | `String`                      |                                                                       |
| `type`        | `CharacterCastingType` (enum) | @default(primary)                                                     |
| `notes`       | `String?`                     |                                                                       |
| `createdAt`   | `DateTime`                    | @default(now())                                                       |
| `updatedAt`   | `DateTime`                    | @updatedAt                                                            |
| `character`   | → `Character`                 | @relation(fields: [characterId], references: [id], onDelete: Cascade) |
| `user`        | → `User`                      | @relation(fields: [userId], references: [id], onDelete: Cascade)      |

- `@@unique([characterId, userId, type], name: "characterId_userId_type")`

### `Scene`

| Feld              | Typ                      | Attribute / Beschreibung                                                                                      |
| ----------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `id`              | `String`                 | @id @default(cuid())                                                                                          |
| `showId`          | `String`                 |                                                                                                               |
| `sequence`        | `Int`                    | @default(0)                                                                                                   |
| `identifier`      | `String?`                |                                                                                                               |
| `title`           | `String?`                |                                                                                                               |
| `slug`            | `String?`                |                                                                                                               |
| `summary`         | `String?`                |                                                                                                               |
| `location`        | `String?`                |                                                                                                               |
| `timeOfDay`       | `String?`                |                                                                                                               |
| `durationMinutes` | `Int?`                   |                                                                                                               |
| `act`             | `Int`                    | @default(1) Akt (1, 2, …); die Nummer `identifier` ist `akt.position` und wird beim Umsortieren neu vergeben. |
| `notes`           | `String?`                |                                                                                                               |
| `createdAt`       | `DateTime`               | @default(now())                                                                                               |
| `updatedAt`       | `DateTime`               | @updatedAt                                                                                                    |
| `show`            | → `Show`                 | @relation(fields: [showId], references: [id], onDelete: Cascade)                                              |
| `characters`      | → `SceneCharacter[]`     |                                                                                                               |
| `breakdownItems`  | → `SceneBreakdownItem[]` |                                                                                                               |
| `rehearsals`      | → `EventBlock[]`         |                                                                                                               |

- `@@unique([showId, slug], name: "showId_slug")`
- `@@index([showId, sequence])`

### `SceneCharacter`

| Feld          | Typ           | Attribute / Beschreibung                                              |
| ------------- | ------------- | --------------------------------------------------------------------- |
| `id`          | `String`      | @id @default(cuid())                                                  |
| `sceneId`     | `String`      |                                                                       |
| `characterId` | `String`      |                                                                       |
| `isFeatured`  | `Boolean`     | @default(false)                                                       |
| `note`        | `String?`     |                                                                       |
| `order`       | `Int`         | @default(0)                                                           |
| `scene`       | → `Scene`     | @relation(fields: [sceneId], references: [id], onDelete: Cascade)     |
| `character`   | → `Character` | @relation(fields: [characterId], references: [id], onDelete: Cascade) |

- `@@unique([sceneId, characterId], name: "sceneId_characterId")`
- `@@index([characterId])`

### `SceneBreakdownItem`

| Feld           | Typ                      | Attribute / Beschreibung                                                                    |
| -------------- | ------------------------ | ------------------------------------------------------------------------------------------- |
| `id`           | `String`                 | @id @default(cuid())                                                                        |
| `sceneId`      | `String`                 |                                                                                             |
| `departmentId` | `String`                 |                                                                                             |
| `title`        | `String`                 |                                                                                             |
| `description`  | `String?`                |                                                                                             |
| `status`       | `BreakdownStatus` (enum) | @default(planned)                                                                           |
| `neededBy`     | `DateTime?`              |                                                                                             |
| `note`         | `String?`                |                                                                                             |
| `assignedToId` | `String?`                |                                                                                             |
| `createdAt`    | `DateTime`               | @default(now())                                                                             |
| `updatedAt`    | `DateTime`               | @updatedAt                                                                                  |
| `scene`        | → `Scene`                | @relation(fields: [sceneId], references: [id], onDelete: Cascade)                           |
| `department`   | → `Department`           | @relation(fields: [departmentId], references: [id], onDelete: Cascade)                      |
| `assignedTo`   | → `User?`                | @relation("BreakdownAssignee", fields: [assignedToId], references: [id], onDelete: SetNull) |

- `@@index([sceneId, departmentId])`

## Gewerke (Departments)

### `Department`

> Gewerk einer Produktion.

| Feld                   | Typ                         | Attribute / Beschreibung                                              |
| ---------------------- | --------------------------- | --------------------------------------------------------------------- |
| `id`                   | `String`                    | @id @default(cuid())                                                  |
| `showId`               | `String`                    |                                                                       |
| `templateId`           | `String`                    |                                                                       |
| `slug`                 | `String`                    |                                                                       |
| `name`                 | `String`                    |                                                                       |
| `description`          | `String?`                   |                                                                       |
| `color`                | `String?`                   |                                                                       |
| `isCore`               | `Boolean`                   | @default(true)                                                        |
| `requiresJoinApproval` | `Boolean`                   | @default(false)                                                       |
| `sortOrder`            | `Int`                       | @default(0)                                                           |
| `archivedAt`           | `DateTime?`                 |                                                                       |
| `createdAt`            | `DateTime`                  | @default(now())                                                       |
| `updatedAt`            | `DateTime`                  | @updatedAt                                                            |
| `show`                 | → `Show`                    | @relation(fields: [showId], references: [id], onDelete: Cascade)      |
| `template`             | → `DepartmentTemplate`      | @relation(fields: [templateId], references: [id], onDelete: Restrict) |
| `memberships`          | → `DepartmentMembership[]`  |                                                                       |
| `breakdownItems`       | → `SceneBreakdownItem[]`    |                                                                       |
| `boardColumns`         | → `DepartmentBoardColumn[]` |                                                                       |
| `permissions`          | → `DepartmentPermission[]`  |                                                                       |
| `events`               | → `CalendarEvent[]`         |                                                                       |
| `eventBlocks`          | → `EventBlock[]`            |                                                                       |
| `eventTasks`           | → `EventNote[]`             |                                                                       |
| `documents`            | → `DepartmentDocument[]`    |                                                                       |
| `milestones`           | → `ShowMilestone[]`         |                                                                       |

- `@@unique([showId, slug], name: "showId_slug")`
- `@@index([templateId])`

### `DepartmentMembership`

| Feld           | Typ                                 | Attribute / Beschreibung                                                                                 |
| -------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `id`           | `String`                            | @id @default(cuid())                                                                                     |
| `departmentId` | `String`                            |                                                                                                          |
| `userId`       | `String`                            |                                                                                                          |
| `role`         | `DepartmentMembershipRole` (enum)   | @default(member)                                                                                         |
| `status`       | `DepartmentMembershipStatus` (enum) | @default(active)                                                                                         |
| `source`       | `DepartmentAssignmentSource` (enum) | @default(assigned)                                                                                       |
| `title`        | `String?`                           |                                                                                                          |
| `note`         | `String?`                           |                                                                                                          |
| `assignedById` | `String?`                           |                                                                                                          |
| `decidedAt`    | `DateTime?`                         |                                                                                                          |
| `createdAt`    | `DateTime`                          | @default(now())                                                                                          |
| `updatedAt`    | `DateTime`                          | @updatedAt                                                                                               |
| `department`   | → `Department`                      | @relation(fields: [departmentId], references: [id], onDelete: Cascade)                                   |
| `user`         | → `User`                            | @relation(fields: [userId], references: [id], onDelete: Cascade)                                         |
| `assignedBy`   | → `User?`                           | @relation("DepartmentMembershipAssignedBy", fields: [assignedById], references: [id], onDelete: SetNull) |

- `@@unique([departmentId, userId], name: "departmentId_userId")`
- `@@index([userId, status])`

### `DepartmentTask`

| Feld           | Typ                            | Attribute / Beschreibung                                                                        |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------------------- |
| `id`           | `String`                       | @id @default(cuid())                                                                            |
| `departmentId` | `String`                       |                                                                                                 |
| `columnId`     | `String?`                      |                                                                                                 |
| `position`     | `Int`                          | @default(0)                                                                                     |
| `priority`     | `TaskPriority` (enum)          | @default(normal)                                                                                |
| `title`        | `String`                       |                                                                                                 |
| `description`  | `String?`                      |                                                                                                 |
| `status`       | `TaskStatus` (enum)            | @default(todo)                                                                                  |
| `dueAt`        | `DateTime?`                    |                                                                                                 |
| `milestoneId`  | `String?`                      | Zugehöriger Meilenstein im Produktionsplan; ohne eigene Frist gilt dessen Fälligkeit.           |
| `createdById`  | `String`                       |                                                                                                 |
| `createdAt`    | `DateTime`                     | @default(now())                                                                                 |
| `updatedAt`    | `DateTime`                     | @updatedAt                                                                                      |
| `department`   | → `Department`                 | @relation(fields: [departmentId], references: [id], onDelete: Cascade)                          |
| `milestone`    | → `ShowMilestone?`             | @relation(fields: [milestoneId], references: [id], onDelete: SetNull)                           |
| `column`       | → `DepartmentBoardColumn?`     | @relation(fields: [columnId], references: [id], onDelete: SetNull)                              |
| `creator`      | → `User`                       | @relation("DepartmentTaskCreator", fields: [createdById], references: [id], onDelete: Restrict) |
| `assignments`  | → `DepartmentTaskAssignment[]` |                                                                                                 |
| `comments`     | → `DepartmentTaskComment[]`    |                                                                                                 |
| `eventNote`    | → `EventNote?`                 |                                                                                                 |

- `@@index([departmentId, status])`
- `@@index([milestoneId])`
- `@@index([columnId, position])`
- `@@index([createdAt])`

### `DepartmentTaskAssignment`

| Feld        | Typ                | Attribute / Beschreibung                                         |
| ----------- | ------------------ | ---------------------------------------------------------------- |
| `id`        | `String`           | @id @default(cuid())                                             |
| `taskId`    | `String`           |                                                                  |
| `userId`    | `String`           |                                                                  |
| `createdAt` | `DateTime`         | @default(now())                                                  |
| `task`      | → `DepartmentTask` | @relation(fields: [taskId], references: [id], onDelete: Cascade) |
| `user`      | → `User`           | @relation(fields: [userId], references: [id], onDelete: Cascade) |

- `@@unique([taskId, userId])`
- `@@index([userId])`

### `DepartmentPermission`

> Abweichung eines Gewerks von seiner Blaupause; gilt für alle Mitglieder des Gewerks.

| Feld           | Typ                               | Attribute / Beschreibung                                               |
| -------------- | --------------------------------- | ---------------------------------------------------------------------- |
| `id`           | `String`                          | @id @default(cuid())                                                   |
| `departmentId` | `String`                          |                                                                        |
| `permissionId` | `String`                          |                                                                        |
| `mode`         | `DepartmentPermissionMode` (enum) | @default(grant)                                                        |
| `department`   | → `Department`                    | @relation(fields: [departmentId], references: [id], onDelete: Cascade) |
| `permission`   | → `Permission`                    | @relation(fields: [permissionId], references: [id], onDelete: Cascade) |

- `@@unique([departmentId, permissionId])`

### `DepartmentDocument`

| Feld           | Typ            | Attribute / Beschreibung                                               |
| -------------- | -------------- | ---------------------------------------------------------------------- |
| `id`           | `String`       | @id @default(cuid())                                                   |
| `departmentId` | `String`       |                                                                        |
| `fileName`     | `String`       |                                                                        |
| `mimeType`     | `String`       |                                                                        |
| `fileSize`     | `Int`          |                                                                        |
| `data`         | `Bytes`        |                                                                        |
| `uploadedById` | `String?`      |                                                                        |
| `createdAt`    | `DateTime`     | @default(now())                                                        |
| `department`   | → `Department` | @relation(fields: [departmentId], references: [id], onDelete: Cascade) |
| `uploadedBy`   | → `User?`      | @relation(fields: [uploadedById], references: [id], onDelete: SetNull) |

- `@@index([departmentId, createdAt])`

## Termine, Proben & Anwesenheit

### `CalendarEvent`

> Termine der Organisation (Proben, Vorstellungen, Treffen, Arbeitseinsätze …), angelegt von Planern.

| Feld                 | Typ                         | Attribute / Beschreibung                                                              |
| -------------------- | --------------------------- | ------------------------------------------------------------------------------------- |
| `id`                 | `String`                    | @id @default(cuid())                                                                  |
| `title`              | `String`                    |                                                                                       |
| `kind`               | `CalendarEventKind` (enum)  | @default(OTHER)                                                                       |
| `status`             | `EventStatus` (enum)        | @default(SCHEDULED)                                                                   |
| `start`              | `DateTime`                  |                                                                                       |
| `end`                | `DateTime?`                 |                                                                                       |
| `allDay`             | `Boolean`                   | @default(false)                                                                       |
| `location`           | `String?`                   |                                                                                       |
| `description`        | `String?`                   |                                                                                       |
| `responseDeadline`   | `DateTime?`                 | Frist für Zu-/Absagen.                                                                |
| `scheduleMode`       | `EventScheduleMode` (enum)  | @default(TOGETHER) Proben: alle zur Terminzeit oder gestaffelt mit Uhrzeit pro Szene. |
| `showId`             | `String?`                   |                                                                                       |
| `departmentId`       | `String?`                   | Termin eines Gewerks: nur dessen Mitglieder sehen ihn und sagen zu oder ab.           |
| `createdById`        | `String?`                   |                                                                                       |
| `createdAt`          | `DateTime`                  | @default(now())                                                                       |
| `updatedAt`          | `DateTime`                  | @updatedAt                                                                            |
| `show`               | → `Show?`                   | @relation(fields: [showId], references: [id], onDelete: SetNull)                      |
| `department`         | → `Department?`             | @relation(fields: [departmentId], references: [id], onDelete: Cascade)                |
| `createdBy`          | → `User?`                   | @relation(fields: [createdById], references: [id], onDelete: SetNull)                 |
| `participants`       | → `EventParticipant[]`      |                                                                                       |
| `audienceRules`      | → `EventAudienceRule[]`     |                                                                                       |
| `blocks`             | → `EventBlock[]`            |                                                                                       |
| `responseLogs`       | → `EventResponseLog[]`      |                                                                                       |
| `notifications`      | → `Notification[]`          |                                                                                       |
| `guests`             | → `EventGuest[]`            |                                                                                       |
| `notes`              | → `EventNote[]`             |                                                                                       |
| `actualStart`        | `DateTime?`                 | Probenmodus: tatsächlicher Beginn und tatsächliches Ende.                             |
| `actualEnd`          | `DateTime?`                 |                                                                                       |
| `protocolSummary`    | `String?`                   | Protokoll: freie Zusammenfassung und wann es an die Teilnehmenden ging.               |
| `protocolSentAt`     | `DateTime?`                 |                                                                                       |
| `blockedDays`        | → `BlockedDay[]`            |                                                                                       |
| `reminderDispatches` | → `EventReminderDispatch[]` |                                                                                       |
| `milestone`          | → `ShowMilestone?`          |                                                                                       |

- `@@index([start])`
- `@@index([departmentId, start])`
- `@@index([kind, start])`

### `EventParticipant`

> Person an einem Termin: eingeladen (Proben) und/oder mit Zu-/Absage.

| Feld            | Typ                           | Attribute / Beschreibung                                                                    |
| --------------- | ----------------------------- | ------------------------------------------------------------------------------------------- |
| `id`            | `String`                      | @id @default(cuid())                                                                        |
| `eventId`       | `String`                      |                                                                                             |
| `userId`        | `String`                      |                                                                                             |
| `level`         | `ParticipationLevel` (enum)   | @default(REQUIRED)                                                                          |
| `invited`       | `Boolean`                     | @default(true) Eingeladen; `false` = nur Rückmeldung zu einem Termin für eine ganze Gruppe. |
| `reasons`       | `Json`                        | @default("[]") Warum die Person dabei ist, z. B. ["Bastian (Sz. 3, 5)", "Gewerk Technik"].  |
| `override`      | `ParticipantOverride?` (enum) | Handentscheidung der Planung; übersteht jede Neuberechnung aus den Regeln.                  |
| `levelOverride` | `ParticipationLevel?` (enum)  | Von Hand gesetzte Verbindlichkeit (sonst aus den Regeln).                                   |
| `personalStart` | `DateTime?`                   | Gestaffelte Probe: persönliches Zeitfenster aus den eigenen Szenen.                         |
| `personalEnd`   | `DateTime?`                   |                                                                                             |
| `attendance`    | `AttendanceMark?` (enum)      | Anwesenheit laut Probenmodus (null = nicht erfasst).                                        |
| `arrivedAt`     | `DateTime?`                   | Verspätet gekommen bzw. früher gegangen um.                                                 |
| `leftAt`        | `DateTime?`                   |                                                                                             |
| `response`      | `AttendanceStatus?` (enum)    |                                                                                             |
| `responseNote`  | `String?`                     |                                                                                             |
| `respondedAt`   | `DateTime?`                   |                                                                                             |
| `createdAt`     | `DateTime`                    | @default(now())                                                                             |
| `updatedAt`     | `DateTime`                    | @updatedAt                                                                                  |
| `event`         | → `CalendarEvent`             | @relation(fields: [eventId], references: [id], onDelete: Cascade)                           |
| `user`          | → `User`                      | @relation(fields: [userId], references: [id], onDelete: Cascade)                            |

- `@@unique([eventId, userId], name: "eventId_userId")`
- `@@index([userId])`

### `EventResponseLog`

> Verlauf der Zu-/Absagen (auch durch Planer für andere).

| Feld          | Typ                        | Attribute / Beschreibung                                                                      |
| ------------- | -------------------------- | --------------------------------------------------------------------------------------------- |
| `id`          | `String`                   | @id @default(cuid())                                                                          |
| `eventId`     | `String`                   |                                                                                               |
| `userId`      | `String`                   |                                                                                               |
| `previous`    | `AttendanceStatus?` (enum) |                                                                                               |
| `next`        | `AttendanceStatus?` (enum) |                                                                                               |
| `comment`     | `String?`                  |                                                                                               |
| `changedAt`   | `DateTime`                 | @default(now())                                                                               |
| `changedById` | `String`                   |                                                                                               |
| `event`       | → `CalendarEvent`          | @relation(fields: [eventId], references: [id], onDelete: Cascade)                             |
| `user`        | → `User`                   | @relation("AttendanceLogTarget", fields: [userId], references: [id], onDelete: Cascade)       |
| `changedBy`   | → `User`                   | @relation("AttendanceLogAuthor", fields: [changedById], references: [id], onDelete: Restrict) |

- `@@index([eventId, changedAt])`

### `CalendarFeed`

> Persönlicher Kalender-Abo-Link (ICS). Der Token steht im Link; wer ihn kennt, sieht die Termine.

| Feld                 | Typ                | Attribute / Beschreibung                                                                               |
| -------------------- | ------------------ | ------------------------------------------------------------------------------------------------------ |
| `id`                 | `String`           | @id @default(cuid())                                                                                   |
| `userId`             | `String`           | @unique                                                                                                |
| `token`              | `String`           | @unique                                                                                                |
| `scope`              | `FeedScope` (enum) | @default(MINE) MINE: nur eigene Termine; PRODUCTIONS: zusätzlich alle Proben der eigenen Produktionen. |
| `includeBlockedDays` | `Boolean`          | @default(false)                                                                                        |
| `lastAccessedAt`     | `DateTime?`        |                                                                                                        |
| `createdAt`          | `DateTime`         | @default(now())                                                                                        |
| `updatedAt`          | `DateTime`         | @updatedAt                                                                                             |
| `user`               | → `User`           | @relation(fields: [userId], references: [id], onDelete: Cascade)                                       |

### `FinalRehearsalDuty`

| Feld          | Typ        | Attribute / Beschreibung                                                                              |
| ------------- | ---------- | ----------------------------------------------------------------------------------------------------- |
| `id`          | `String`   | @id @default(cuid())                                                                                  |
| `showId`      | `String`   |                                                                                                       |
| `date`        | `DateTime` |                                                                                                       |
| `title`       | `String`   |                                                                                                       |
| `description` | `String?`  |                                                                                                       |
| `location`    | `String?`  |                                                                                                       |
| `startTime`   | `Int?`     |                                                                                                       |
| `endTime`     | `Int?`     |                                                                                                       |
| `assigneeId`  | `String?`  |                                                                                                       |
| `createdById` | `String`   |                                                                                                       |
| `createdAt`   | `DateTime` | @default(now())                                                                                       |
| `updatedAt`   | `DateTime` | @updatedAt                                                                                            |
| `show`        | → `Show`   | @relation(fields: [showId], references: [id], onDelete: Cascade)                                      |
| `assignee`    | → `User?`  | @relation("FinalRehearsalDutyAssignee", fields: [assigneeId], references: [id], onDelete: SetNull)    |
| `createdBy`   | → `User`   | @relation("FinalRehearsalDutyCreatedBy", fields: [createdById], references: [id], onDelete: Restrict) |

- `@@index([showId, date])`
- `@@index([assigneeId])`

## Benachrichtigungen & Erinnerungen

### `Notification`

| Feld         | Typ                         | Attribute / Beschreibung                                                                                        |
| ------------ | --------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `id`         | `String`                    | @id @default(cuid())                                                                                            |
| `title`      | `String`                    |                                                                                                                 |
| `body`       | `String?`                   |                                                                                                                 |
| `type`       | `String?`                   |                                                                                                                 |
| `createdAt`  | `DateTime`                  | @default(now())                                                                                                 |
| `eventId`    | `String?`                   |                                                                                                                 |
| `event`      | → `CalendarEvent?`          | @relation(fields: [eventId], references: [id], onDelete: Cascade)                                               |
| `category`   | `String`                    | @default("system") Siehe `src/lib/notifications/types.ts`: proben \| termine \| gewerke \| produktion \| system |
| `kind`       | `String`                    | @default("info") info = Hinweis, action = braucht eine Reaktion (bleibt offen bis erledigt)                     |
| `priority`   | `String`                    | @default("normal") normal \| urgent                                                                             |
| `actionUrl`  | `String?`                   |                                                                                                                 |
| `groupKey`   | `String?`                   | Gleicher Schlüssel = ein Bündel in der Glocke (z. B. `decline:<eventId>`)                                       |
| `showId`     | `String?`                   |                                                                                                                 |
| `actorId`    | `String?`                   |                                                                                                                 |
| `data`       | `Json?`                     |                                                                                                                 |
| `recipients` | → `NotificationRecipient[]` |                                                                                                                 |

- `@@index([groupKey])`

### `NotificationRecipient`

| Feld             | Typ              | Attribute / Beschreibung                                                 |
| ---------------- | ---------------- | ------------------------------------------------------------------------ |
| `id`             | `String`         | @id @default(cuid())                                                     |
| `notificationId` | `String`         |                                                                          |
| `userId`         | `String`         |                                                                          |
| `readAt`         | `DateTime?`      |                                                                          |
| `doneAt`         | `DateTime?`      |                                                                          |
| `archivedAt`     | `DateTime?`      |                                                                          |
| `pushedAt`       | `DateTime?`      |                                                                          |
| `notification`   | → `Notification` | @relation(fields: [notificationId], references: [id], onDelete: Cascade) |
| `user`           | → `User`         | @relation(fields: [userId], references: [id], onDelete: Cascade)         |

- `@@unique([notificationId, userId])`
- `@@index([userId, archivedAt, doneAt])`

### `NotificationPreference`

> Kanalwahl je Kategorie (proben | termine | gewerke | produktion | system). Ohne Eintrag gelten die Standardwerte aus `src/lib/notifications/preferences.ts`.

| Feld       | Typ       | Attribute / Beschreibung                                         |
| ---------- | --------- | ---------------------------------------------------------------- |
| `userId`   | `String`  |                                                                  |
| `category` | `String`  |                                                                  |
| `push`     | `Boolean` |                                                                  |
| `email`    | `Boolean` | @default(false)                                                  |
| `user`     | → `User`  | @relation(fields: [userId], references: [id], onDelete: Cascade) |

- `@@id([userId, category])`

### `NotificationSettings`

> Allgemeine Benachrichtigungs-Einstellungen, z. B. Ruhezeit für Push (Minuten ab Mitternacht, Europe/Berlin; Ende kleiner als Beginn = über Mitternacht). Dringendes kommt trotzdem.

| Feld           | Typ       | Attribute / Beschreibung                                                                                                                                                                     |
| -------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `userId`       | `String`  | @id                                                                                                                                                                                          |
| `quietStart`   | `Int?`    |                                                                                                                                                                                              |
| `quietEnd`     | `Int?`    |                                                                                                                                                                                              |
| `reminderLead` | `String?` | Vorlaufzeit für Termin-Erinnerungen: `never` \| `1h` \| `2h` \| `12h` \| `1d` \| `2d` \| `3d` \| `7d`. Ohne Eintrag gilt `DEFAULT_REMINDER_LEAD` aus `src/lib/notifications/preferences.ts`. |
| `user`         | → `User`  | @relation(fields: [userId], references: [id], onDelete: Cascade)                                                                                                                             |

### `PushSubscription`

> Web-Push-Abo eines Geräts (Browser/installierte App).

| Feld         | Typ         | Attribute / Beschreibung                                             |
| ------------ | ----------- | -------------------------------------------------------------------- |
| `id`         | `String`    | @id @default(cuid())                                                 |
| `userId`     | `String`    |                                                                      |
| `endpoint`   | `String`    | @unique                                                              |
| `p256dh`     | `String`    |                                                                      |
| `auth`       | `String`    |                                                                      |
| `userAgent`  | `String?`   |                                                                      |
| `label`      | `String?`   | Kurzname für die Geräteliste, z. B. „iPhone“ oder „Chrome (Windows)“ |
| `createdAt`  | `DateTime`  | @default(now())                                                      |
| `lastUsedAt` | `DateTime?` |                                                                      |
| `user`       | → `User`    | @relation(fields: [userId], references: [id], onDelete: Cascade)     |

- `@@index([userId])`

### `EventReminderDispatch`

> Protokoll der versendeten Termin-Erinnerungen (Idempotenz): höchstens eine Zeile je Termin und Person.

| Feld      | Typ               | Attribute / Beschreibung                                                  |
| --------- | ----------------- | ------------------------------------------------------------------------- |
| `id`      | `String`          | @id @default(cuid())                                                      |
| `eventId` | `String`          |                                                                           |
| `userId`  | `String`          |                                                                           |
| `lead`    | `String`          | Vorlaufzeit-Code laut `src/lib/notifications/preferences.ts`, z. B. `1d`. |
| `sentAt`  | `DateTime`        | @default(now())                                                           |
| `event`   | → `CalendarEvent` | @relation(fields: [eventId], references: [id], onDelete: Cascade)         |
| `user`    | → `User`          | @relation(fields: [userId], references: [id], onDelete: Cascade)          |

- `@@unique([eventId, userId])`
- `@@index([userId])`

## Verfügbarkeit & Sperrliste

### `AvailabilityDay`

| Feld               | Typ                       | Attribute / Beschreibung                                         |
| ------------------ | ------------------------- | ---------------------------------------------------------------- |
| `id`               | `String`                  | @id @default(cuid())                                             |
| `userId`           | `String`                  |                                                                  |
| `date`             | `DateTime`                |                                                                  |
| `kind`             | `AvailabilityKind` (enum) |                                                                  |
| `availableFromMin` | `Int?`                    |                                                                  |
| `availableToMin`   | `Int?`                    |                                                                  |
| `note`             | `String?`                 |                                                                  |
| `user`             | → `User`                  | @relation(fields: [userId], references: [id], onDelete: Cascade) |

- `@@unique([userId, date])`

### `AvailabilityTemplate`

| Feld               | Typ                       | Attribute / Beschreibung                                         |
| ------------------ | ------------------------- | ---------------------------------------------------------------- |
| `id`               | `String`                  | @id @default(cuid())                                             |
| `userId`           | `String`                  |                                                                  |
| `weekday`          | `Int`                     | 0=Sonntag … 6=Samstag                                            |
| `kind`             | `AvailabilityKind` (enum) |                                                                  |
| `availableFromMin` | `Int?`                    |                                                                  |
| `availableToMin`   | `Int?`                    |                                                                  |
| `validFrom`        | `DateTime?`               |                                                                  |
| `validTo`          | `DateTime?`               |                                                                  |
| `user`             | → `User`                  | @relation(fields: [userId], references: [id], onDelete: Cascade) |

### `BlockedDay`

> Zu- oder Absage einer Person zu einem Termin.

| Feld        | Typ                     | Attribute / Beschreibung                                              |
| ----------- | ----------------------- | --------------------------------------------------------------------- |
| `id`        | `String`                | @id @default(cuid())                                                  |
| `userId`    | `String`                |                                                                       |
| `date`      | `DateTime`              |                                                                       |
| `reason`    | `String?`               |                                                                       |
| `kind`      | `BlockedDayKind` (enum) | @default(BLOCKED)                                                     |
| `eventId`   | `String?`               | Termin, der diesen Eintrag ausgelöst hat (Absage in „Meine Termine"). |
| `createdAt` | `DateTime`              | @default(now())                                                       |
| `updatedAt` | `DateTime`              | @updatedAt                                                            |
| `user`      | → `User`                | @relation(fields: [userId], references: [id], onDelete: Cascade)      |
| `event`     | → `CalendarEvent?`      | @relation(fields: [eventId], references: [id], onDelete: SetNull)     |

- `@@unique([userId, date])`
- `@@index([eventId])`

### `Availability`

| Feld     | Typ                         | Attribute / Beschreibung                                         |
| -------- | --------------------------- | ---------------------------------------------------------------- |
| `id`     | `String`                    | @id @default(cuid())                                             |
| `userId` | `String`                    |                                                                  |
| `start`  | `DateTime`                  |                                                                  |
| `end`    | `DateTime`                  |                                                                  |
| `status` | `AvailabilityStatus` (enum) |                                                                  |
| `user`   | → `User`                    | @relation(fields: [userId], references: [id], onDelete: Cascade) |

## Persönliche Mitgliedsdaten

### `MemberMeasurement`

> Körpermaße für Kostüme etc.

| Feld        | Typ                      | Attribute / Beschreibung                                         |
| ----------- | ------------------------ | ---------------------------------------------------------------- |
| `id`        | `String`                 | @id @default(cuid())                                             |
| `userId`    | `String`                 |                                                                  |
| `type`      | `MeasurementType` (enum) |                                                                  |
| `value`     | `Float`                  |                                                                  |
| `unit`      | `MeasurementUnit` (enum) |                                                                  |
| `note`      | `String?`                |                                                                  |
| `updatedAt` | `DateTime`               | @updatedAt                                                       |
| `user`      | → `User`                 | @relation(fields: [userId], references: [id], onDelete: Cascade) |

- `@@unique([userId, type])`

### `MemberSize`

> Konfektionsgrößen

| Feld        | Typ        | Attribute / Beschreibung                                         |
| ----------- | ---------- | ---------------------------------------------------------------- |
| `id`        | `String`   | @id @default(cuid())                                             |
| `userId`    | `String`   |                                                                  |
| `category`  | `String`   | z.B. "Oberteil", "Hose", "Schuhe"                                |
| `size`      | `String`   | Die tatsächliche Größe                                           |
| `note`      | `String?`  |                                                                  |
| `updatedAt` | `DateTime` | @updatedAt                                                       |
| `user`      | → `User`   | @relation(fields: [userId], references: [id], onDelete: Cascade) |

- `@@unique([userId, category])`

### `DietaryRestriction`

> Allergien und Unverträglichkeiten

| Feld        | Typ                      | Attribute / Beschreibung                                                                         |
| ----------- | ------------------------ | ------------------------------------------------------------------------------------------------ |
| `id`        | `String`                 | @id @default(cuid())                                                                             |
| `userId`    | `String`                 |                                                                                                  |
| `allergen`  | `String`                 | Was die Allergie/Unverträglichkeit auslöst (Anzeige/Freitext)                                    |
| `taxonCode` | `String?`                | Code aus der Lebensmittel-Taxonomie (docs/Plan/lebensmittel-standard-plan.md); null = ungeklärt. |
| `kind`      | `RestrictionKind` (enum) | @default(ALLERGY)                                                                                |
| `level`     | `AllergyLevel` (enum)    |                                                                                                  |
| `tracesOk`  | `Boolean?`               | Ist der Kontakt mit Spuren unproblematisch? `null` = nicht angegeben (strikt behandeln).         |
| `diagnosed` | `Boolean`                | @default(false) Ärztlich abgeklärt?                                                              |
| `symptoms`  | `String?`                | Beschreibung der Symptome                                                                        |
| `treatment` | `String?`                | Notfallbehandlung                                                                                |
| `note`      | `String?`                |                                                                                                  |
| `isActive`  | `Boolean`                | @default(true)                                                                                   |
| `updatedAt` | `DateTime`               | @updatedAt                                                                                       |
| `user`      | → `User`                 | @relation(fields: [userId], references: [id], onDelete: Cascade)                                 |
| `taxon`     | → `FoodTaxon?`           | @relation(fields: [taxonCode], references: [code], onDelete: SetNull)                            |

- `@@unique([userId, allergen])`
- `@@index([taxonCode])`

### `DietaryAversion`

> Abneigungen und Besonderheiten (nicht medizinisch), z. B. „keine Pilze"

| Feld        | Typ        | Attribute / Beschreibung                                         |
| ----------- | ---------- | ---------------------------------------------------------------- |
| `id`        | `String`   | @id @default(cuid())                                             |
| `userId`    | `String`   |                                                                  |
| `label`     | `String`   |                                                                  |
| `note`      | `String?`  |                                                                  |
| `isActive`  | `Boolean`  | @default(true)                                                   |
| `updatedAt` | `DateTime` | @updatedAt                                                       |
| `user`      | → `User`   | @relation(fields: [userId], references: [id], onDelete: Cascade) |

- `@@unique([userId, label])`

### `Interest`

| Feld           | Typ                | Attribute / Beschreibung                                                                   |
| -------------- | ------------------ | ------------------------------------------------------------------------------------------ |
| `id`           | `String`           | @id @default(cuid())                                                                       |
| `name`         | `String`           | @unique                                                                                    |
| `createdAt`    | `DateTime`         | @default(now())                                                                            |
| `createdById`  | `String?`          |                                                                                            |
| `createdBy`    | → `User?`          | @relation("InterestCreatedBy", fields: [createdById], references: [id], onDelete: SetNull) |
| `userInterest` | → `UserInterest[]` |                                                                                            |

### `UserInterest`

| Feld         | Typ          | Attribute / Beschreibung                                             |
| ------------ | ------------ | -------------------------------------------------------------------- |
| `id`         | `String`     | @id @default(cuid())                                                 |
| `userId`     | `String`     |                                                                      |
| `interestId` | `String`     |                                                                      |
| `createdAt`  | `DateTime`   | @default(now())                                                      |
| `user`       | → `User`     | @relation(fields: [userId], references: [id], onDelete: Cascade)     |
| `interest`   | → `Interest` | @relation(fields: [interestId], references: [id], onDelete: Cascade) |

- `@@unique([userId, interestId])`

### `MemberRolePreference`

> Rollen- und Gewerkewünsche gelten pro Produktion (`showId`). Einträge ohne `showId` stammen aus der Zeit vor der Umstellung und dienen nur noch als Vorschlag.

| Feld        | Typ                           | Attribute / Beschreibung                                         |
| ----------- | ----------------------------- | ---------------------------------------------------------------- |
| `id`        | `String`                      | @id @default(cuid())                                             |
| `userId`    | `String`                      |                                                                  |
| `showId`    | `String?`                     |                                                                  |
| `code`      | `String`                      |                                                                  |
| `domain`    | `RolePreferenceDomain` (enum) |                                                                  |
| `weight`    | `Int`                         |                                                                  |
| `createdAt` | `DateTime`                    | @default(now())                                                  |
| `updatedAt` | `DateTime`                    | @updatedAt                                                       |
| `user`      | → `User`                      | @relation(fields: [userId], references: [id], onDelete: Cascade) |
| `show`      | → `Show?`                     | @relation(fields: [showId], references: [id], onDelete: Cascade) |

- `@@unique([userId, showId, code])`
- `@@index([showId])`

## Lebensmittel & Rezepte

### `FoodTaxon`

| Feld            | Typ                      | Attribute / Beschreibung                                                           |
| --------------- | ------------------------ | ---------------------------------------------------------------------------------- |
| `code`          | `String`                 | @id z. B. "en:hazelnut", eigene Codes "x:alpha-gal"                                |
| `kind`          | `FoodTaxonKind` (enum)   |                                                                                    |
| `source`        | `FoodTaxonSource` (enum) |                                                                                    |
| `nameDe`        | `String?`                |                                                                                    |
| `nameEn`        | `String?`                |                                                                                    |
| `synonymsDe`    | `String[]`               |                                                                                    |
| `synonymsEn`    | `String[]`               |                                                                                    |
| `parentCodes`   | `String[]`               |                                                                                    |
| `allergenCodes` | `String[]`               | Direkt zugeordnete Allergen-Codes (vererbt sich über parentCodes).                 |
| `impliesCodes`  | `String[]`               | Weitere Codes, die dieses Taxon auslöst (eigene Ergänzung, z. B. Hafer → Gluten).  |
| `vegan`         | `String?`                | yes \| no \| maybe (OFF-Eigenschaft, vererbt)                                      |
| `vegetarian`    | `String?`                | yes \| no \| maybe                                                                 |
| `lmiv`          | `Boolean`                | @default(false) Eines der 14 kennzeichnungspflichtigen Allergene (LMIV Anhang II). |
| `sourceVersion` | `String?`                |                                                                                    |
| `updatedAt`     | `DateTime`               | @updatedAt                                                                         |
| `aliases`       | → `FoodTaxonAlias[]`     |                                                                                    |
| `restrictions`  | → `DietaryRestriction[]` |                                                                                    |

- `@@index([kind])`
- `@@index([nameDe])`

### `FoodTaxonAlias`

> Gelernte Zuordnung Freitext → Taxon; normalisierter Text ist eindeutig.

| Feld          | Typ                           | Attribute / Beschreibung                                              |
| ------------- | ----------------------------- | --------------------------------------------------------------------- |
| `id`          | `String`                      | @id @default(cuid())                                                  |
| `text`        | `String`                      | @unique                                                               |
| `taxonCode`   | `String`                      |                                                                       |
| `source`      | `FoodTaxonAliasSource` (enum) | @default(CONFIRMED)                                                   |
| `createdById` | `String?`                     |                                                                       |
| `createdAt`   | `DateTime`                    | @default(now())                                                       |
| `taxon`       | → `FoodTaxon`                 | @relation(fields: [taxonCode], references: [code], onDelete: Cascade) |
| `createdBy`   | → `User?`                     | @relation(fields: [createdById], references: [id], onDelete: SetNull) |

- `@@index([taxonCode])`

### `FoodItem`

> Ein konkretes Lebensmittel mit Nährwerten je 100 g (BLS), ein Produkt (OFF, Barcode) oder eigen.

| Feld                | Typ                      | Attribute / Beschreibung                                                                   |
| ------------------- | ------------------------ | ------------------------------------------------------------------------------------------ |
| `id`                | `String`                 | @id @default(cuid())                                                                       |
| `source`            | `FoodItemSource` (enum)  |                                                                                            |
| `sourceId`          | `String`                 | BLS-Code, Barcode oder eigene Kennung                                                      |
| `nameDe`            | `String`                 |                                                                                            |
| `nameEn`            | `String?`                |                                                                                            |
| `groupCode`         | `String?`                | Hauptgruppe der Quelle (BLS: Buchstabe des Codes).                                         |
| `nutrients`         | `Json`                   | Nährwerte je 100 g: { [Nährstoffcode]: Zahl } – Codes wie FoodNutrient.code.               |
| `taxonCodes`        | `String[]`               |                                                                                            |
| `tracesCodes`       | `String[]`               |                                                                                            |
| `matchStatus`       | `FoodMatchStatus` (enum) | @default(UNCLEAR)                                                                          |
| `pieceWeightG`      | `Float?`                 | Gewicht eines Stücks in g (für Mengen wie „2 Eier“), falls bekannt.                        |
| `densityGPerMl`     | `Float?`                 | Dichte g/ml für Volumenangaben, falls bekannt.                                             |
| `sourceVersion`     | `String?`                |                                                                                            |
| `createdById`       | `String?`                |                                                                                            |
| `createdAt`         | `DateTime`               | @default(now())                                                                            |
| `updatedAt`         | `DateTime`               | @updatedAt                                                                                 |
| `createdBy`         | → `User?`                | @relation("FoodItemCreatedBy", fields: [createdById], references: [id], onDelete: SetNull) |
| `recipeIngredients` | → `RecipeIngredient[]`   |                                                                                            |

- `@@unique([source, sourceId])`
- `@@index([nameDe])`

### `FoodNutrient`

> Nährstoffkatalog (BLS-Komponenten): Code, Bezeichnung, Einheit.

| Feld        | Typ       | Attribute / Beschreibung      |
| ----------- | --------- | ----------------------------- |
| `code`      | `String`  | @id z. B. "ENERCC", "PROT625" |
| `nameDe`    | `String`  |                               |
| `nameEn`    | `String`  |                               |
| `unit`      | `String`  |                               |
| `groupDe`   | `String?` |                               |
| `sortOrder` | `Int`     | @default(0)                   |

### `FoodDataImport`

> Protokoll der Datenimporte (Quelle, Version, Umfang).

| Feld         | Typ        | Attribute / Beschreibung |
| ------------ | ---------- | ------------------------ |
| `id`         | `String`   | @id @default(cuid())     |
| `source`     | `String`   | off-taxonomy \| bls \| … |
| `version`    | `String`   |                          |
| `itemCount`  | `Int`      |                          |
| `note`       | `String?`  |                          |
| `importedAt` | `DateTime` | @default(now())          |

- `@@index([source, importedAt])`

### `Recipe`

> --------------------------------------------------------------------------------------------- Rezepte (docs/Plan/rezepte-plan.md) ---------------------------------------------------------------------------------------------

| Feld          | Typ                    | Attribute / Beschreibung                                                                                                                |
| ------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `id`          | `String`               | @id @default(cuid())                                                                                                                    |
| `title`       | `String`               |                                                                                                                                         |
| `description` | `String?`              |                                                                                                                                         |
| `servings`    | `Int`                  | @default(4)                                                                                                                             |
| `steps`       | `Json`                 | @default("[]") Arbeitsschritte als Liste von Texten.                                                                                    |
| `tags`        | `String[]`             |                                                                                                                                         |
| `sourceUrl`   | `String?`              |                                                                                                                                         |
| `sourceName`  | `String?`              |                                                                                                                                         |
| `prepMinutes` | `Int?`                 |                                                                                                                                         |
| `cookMinutes` | `Int?`                 |                                                                                                                                         |
| `computed`    | `Json?`                | Zwischengespeicherte Auswertung (Allergene, Ernährungsformen, Nährwerte je Portion), wird bei jeder Änderung der Zutaten neu berechnet. |
| `computedAt`  | `DateTime?`            |                                                                                                                                         |
| `archivedAt`  | `DateTime?`            |                                                                                                                                         |
| `createdById` | `String?`              |                                                                                                                                         |
| `createdAt`   | `DateTime`             | @default(now())                                                                                                                         |
| `updatedAt`   | `DateTime`             | @updatedAt                                                                                                                              |
| `createdBy`   | → `User?`              | @relation("RecipeCreatedBy", fields: [createdById], references: [id], onDelete: SetNull)                                                |
| `version`     | `Int`                  | @default(1) Wird bei jeder Änderung erhöht; der vorherige Stand liegt in RecipeRevision.                                                |
| `updatedById` | `String?`              |                                                                                                                                         |
| `updatedBy`   | → `User?`              | @relation("RecipeUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)                                                |
| `ingredients` | → `RecipeIngredient[]` |                                                                                                                                         |
| `ratings`     | → `RecipeRating[]`     |                                                                                                                                         |
| `comments`    | → `RecipeComment[]`    |                                                                                                                                         |
| `revisions`   | → `RecipeRevision[]`   |                                                                                                                                         |

- `@@index([title])`

### `RecipeIngredient`

| Feld         | Typ                      | Attribute / Beschreibung                                             |
| ------------ | ------------------------ | -------------------------------------------------------------------- |
| `id`         | `String`                 | @id @default(cuid())                                                 |
| `recipeId`   | `String`                 |                                                                      |
| `position`   | `Int`                    |                                                                      |
| `rawText`    | `String`                 |                                                                      |
| `amount`     | `Float?`                 |                                                                      |
| `unit`       | `String?`                | normalisiert: g, kg, ml, l, tl, el, prise, stueck, …                 |
| `name`       | `String`                 |                                                                      |
| `note`       | `String?`                |                                                                      |
| `optional`   | `Boolean`                | @default(false)                                                      |
| `foodItemId` | `String?`                |                                                                      |
| `taxonCodes` | `String[]`               | Taxa direkt an der Zeile (falls ohne FoodItem zugeordnet).           |
| `status`     | `FoodMatchStatus` (enum) | @default(UNCLEAR)                                                    |
| `recipe`     | → `Recipe`               | @relation(fields: [recipeId], references: [id], onDelete: Cascade)   |
| `foodItem`   | → `FoodItem?`            | @relation(fields: [foodItemId], references: [id], onDelete: SetNull) |

- `@@index([recipeId, position])`
- `@@index([foodItemId])`

### `RecipeRating`

| Feld        | Typ        | Attribute / Beschreibung                                           |
| ----------- | ---------- | ------------------------------------------------------------------ |
| `id`        | `String`   | @id @default(cuid())                                               |
| `recipeId`  | `String`   |                                                                    |
| `userId`    | `String`   |                                                                    |
| `stars`     | `Int`      |                                                                    |
| `createdAt` | `DateTime` | @default(now())                                                    |
| `updatedAt` | `DateTime` | @updatedAt                                                         |
| `recipe`    | → `Recipe` | @relation(fields: [recipeId], references: [id], onDelete: Cascade) |
| `user`      | → `User`   | @relation(fields: [userId], references: [id], onDelete: Cascade)   |

- `@@unique([recipeId, userId])`

### `RecipeComment`

| Feld        | Typ        | Attribute / Beschreibung                                           |
| ----------- | ---------- | ------------------------------------------------------------------ |
| `id`        | `String`   | @id @default(cuid())                                               |
| `recipeId`  | `String`   |                                                                    |
| `userId`    | `String`   |                                                                    |
| `body`      | `String`   |                                                                    |
| `createdAt` | `DateTime` | @default(now())                                                    |
| `updatedAt` | `DateTime` | @updatedAt                                                         |
| `recipe`    | → `Recipe` | @relation(fields: [recipeId], references: [id], onDelete: Cascade) |
| `user`      | → `User`   | @relation(fields: [userId], references: [id], onDelete: Cascade)   |

- `@@index([recipeId, createdAt])`

## Finanzen

### `FinanceFund`

> Geldtopf (z. B. Förderverein, Schule, Barkasse), wird getrennt geführt.

| Feld          | Typ                      | Attribute / Beschreibung              |
| ------------- | ------------------------ | ------------------------------------- |
| `id`          | `String`                 | @id @default(cuid())                  |
| `name`        | `String`                 | @unique                               |
| `description` | `String?`                |                                       |
| `kind`        | `FinanceFundKind` (enum) | @default(bank)                        |
| `sortOrder`   | `Int`                    | @default(0)                           |
| `archivedAt`  | `DateTime?`              |                                       |
| `createdAt`   | `DateTime`               | @default(now())                       |
| `updatedAt`   | `DateTime`               | @updatedAt                            |
| `entries`     | → `FinanceEntry[]`       | @relation("FinanceEntryFund")         |
| `transfersIn` | → `FinanceEntry[]`       | @relation("FinanceEntryTransferFund") |
| `budgets`     | → `FinanceBudget[]`      |                                       |
| `claims`      | → `ExpenseClaim[]`       |                                       |
| `cashCounts`  | → `CashCount[]`          |                                       |

### `FinancePeriod`

> Abrechnungszeitraum mit eigenem Nummernkreis: eine Produktion oder „Allgemein“ je Jahr.

| Feld            | Typ                        | Attribute / Beschreibung                                          |
| --------------- | -------------------------- | ----------------------------------------------------------------- |
| `id`            | `String`                   | @id @default(cuid())                                              |
| `kind`          | `FinancePeriodKind` (enum) |                                                                   |
| `showId`        | `String?`                  | @unique                                                           |
| `year`          | `Int`                      |                                                                   |
| `name`          | `String`                   |                                                                   |
| `code`          | `String`                   | @unique                                                           |
| `nextNumber`    | `Int`                      | @default(1)                                                       |
| `lockedThrough` | `Int`                      | @default(0)                                                       |
| `closedAt`      | `DateTime?`                |                                                                   |
| `createdAt`     | `DateTime`                 | @default(now())                                                   |
| `updatedAt`     | `DateTime`                 | @updatedAt                                                        |
| `show`          | → `Show?`                  | @relation(fields: [showId], references: [id], onDelete: Restrict) |
| `entries`       | → `FinanceEntry[]`         |                                                                   |
| `budgets`       | → `FinanceBudget[]`        |                                                                   |
| `claims`        | → `ExpenseClaim[]`         |                                                                   |

- `@@index([kind, year])`

### `FinanceCategory`

| Feld         | Typ                          | Attribute / Beschreibung |
| ------------ | ---------------------------- | ------------------------ |
| `id`         | `String`                     | @id @default(cuid())     |
| `name`       | `String`                     |                          |
| `type`       | `FinanceCategoryType` (enum) |                          |
| `sortOrder`  | `Int`                        | @default(0)              |
| `archivedAt` | `DateTime?`                  |                          |
| `createdAt`  | `DateTime`                   | @default(now())          |
| `updatedAt`  | `DateTime`                   | @updatedAt               |
| `entries`    | → `FinanceEntry[]`           |                          |
| `budgets`    | → `FinanceBudget[]`          |                          |
| `claims`     | → `ExpenseClaim[]`           |                          |

- `@@unique([type, name])`

### `FinanceBudget`

> Soll je Zeitraum, optional eingeschränkt auf Topf, Gewerk und Kategorie.

| Feld           | Typ                  | Attribute / Beschreibung                                                |
| -------------- | -------------------- | ----------------------------------------------------------------------- |
| `id`           | `String`             | @id @default(cuid())                                                    |
| `periodId`     | `String`             |                                                                         |
| `fundId`       | `String?`            |                                                                         |
| `departmentId` | `String?`            |                                                                         |
| `categoryId`   | `String?`            |                                                                         |
| `plannedCents` | `Int`                | @default(0)                                                             |
| `notes`        | `String?`            |                                                                         |
| `createdAt`    | `DateTime`           | @default(now())                                                         |
| `updatedAt`    | `DateTime`           | @updatedAt                                                              |
| `period`       | → `FinancePeriod`    | @relation(fields: [periodId], references: [id], onDelete: Restrict)     |
| `fund`         | → `FinanceFund?`     | @relation(fields: [fundId], references: [id], onDelete: Restrict)       |
| `department`   | → `Department?`      | @relation(fields: [departmentId], references: [id], onDelete: Restrict) |
| `category`     | → `FinanceCategory?` | @relation(fields: [categoryId], references: [id], onDelete: Restrict)   |

- `@@index([periodId])`
- `@@index([departmentId])`

### `FinanceEntry`

> Kassenbuch-Zeile. Beträge immer positiv in Cent, Richtung über `type`. Festgeschriebene Buchungen (`number <= period.lockedThrough`) werden nur per Storno (`reversalOfId`) korrigiert.

| Feld                 | Typ                         | Attribute / Beschreibung                                                                              |
| -------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------- |
| `id`                 | `String`                    | @id @default(cuid())                                                                                  |
| `periodId`           | `String`                    |                                                                                                       |
| `number`             | `Int`                       |                                                                                                       |
| `fundId`             | `String`                    |                                                                                                       |
| `transferFundId`     | `String?`                   |                                                                                                       |
| `type`               | `FinanceEntryType` (enum)   |                                                                                                       |
| `amountCents`        | `Int`                       |                                                                                                       |
| `bookingDate`        | `DateTime`                  | @db.Date                                                                                              |
| `description`        | `String`                    |                                                                                                       |
| `counterparty`       | `String?`                   |                                                                                                       |
| `categoryId`         | `String?`                   |                                                                                                       |
| `departmentId`       | `String?`                   |                                                                                                       |
| `objectId`           | `String?`                   |                                                                                                       |
| `performanceEventId` | `String?`                   |                                                                                                       |
| `source`             | `FinanceEntrySource` (enum) | @default(manual)                                                                                      |
| `donorName`          | `String?`                   |                                                                                                       |
| `donorAddress`       | `String?`                   |                                                                                                       |
| `reversalOfId`       | `String?`                   | @unique                                                                                               |
| `createdById`        | `String`                    |                                                                                                       |
| `createdAt`          | `DateTime`                  | @default(now())                                                                                       |
| `updatedAt`          | `DateTime`                  | @updatedAt                                                                                            |
| `period`             | → `FinancePeriod`           | @relation(fields: [periodId], references: [id], onDelete: Restrict)                                   |
| `fund`               | → `FinanceFund`             | @relation("FinanceEntryFund", fields: [fundId], references: [id], onDelete: Restrict)                 |
| `transferFund`       | → `FinanceFund?`            | @relation("FinanceEntryTransferFund", fields: [transferFundId], references: [id], onDelete: Restrict) |
| `category`           | → `FinanceCategory?`        | @relation(fields: [categoryId], references: [id], onDelete: Restrict)                                 |
| `department`         | → `Department?`             | @relation(fields: [departmentId], references: [id], onDelete: Restrict)                               |
| `object`             | → `ProductionObject?`       | @relation(fields: [objectId], references: [id], onDelete: SetNull)                                    |
| `performanceEvent`   | → `CalendarEvent?`          | @relation(fields: [performanceEventId], references: [id], onDelete: SetNull)                          |
| `reversalOf`         | → `FinanceEntry?`           | @relation("FinanceEntryReversal", fields: [reversalOfId], references: [id], onDelete: Restrict)       |
| `reversedBy`         | → `FinanceEntry?`           | @relation("FinanceEntryReversal")                                                                     |
| `createdBy`          | → `User`                    | @relation("FinanceEntryCreatedBy", fields: [createdById], references: [id], onDelete: Restrict)       |
| `claim`              | → `ExpenseClaim?`           |                                                                                                       |
| `cashCount`          | → `CashCount?`              |                                                                                                       |
| `receipts`           | → `FinanceReceipt[]`        |                                                                                                       |
| `logs`               | → `FinanceLog[]`            |                                                                                                       |

- `@@unique([periodId, number])`
- `@@index([fundId, bookingDate])`
- `@@index([departmentId])`
- `@@index([objectId])`

### `FinanceReceipt`

> Beleg (Foto/PDF) zu einer Buchung oder Auslage, Bytes in der DB wie bei Ausstattungsfotos. `ocr` bleibt leer (Belegerkennung später).

| Feld           | Typ               | Attribute / Beschreibung                                                                           |
| -------------- | ----------------- | -------------------------------------------------------------------------------------------------- |
| `id`           | `String`          | @id @default(cuid())                                                                               |
| `entryId`      | `String?`         |                                                                                                    |
| `claimId`      | `String?`         |                                                                                                    |
| `data`         | `Bytes`           |                                                                                                    |
| `filename`     | `String`          |                                                                                                    |
| `mimeType`     | `String`          |                                                                                                    |
| `size`         | `Int`             |                                                                                                    |
| `ocr`          | `Json?`           |                                                                                                    |
| `uploadedById` | `String?`         |                                                                                                    |
| `createdAt`    | `DateTime`        | @default(now())                                                                                    |
| `entry`        | → `FinanceEntry?` | @relation(fields: [entryId], references: [id], onDelete: Restrict)                                 |
| `claim`        | → `ExpenseClaim?` | @relation(fields: [claimId], references: [id], onDelete: Cascade)                                  |
| `uploadedBy`   | → `User?`         | @relation("FinanceReceiptUploadedBy", fields: [uploadedById], references: [id], onDelete: SetNull) |

- `@@index([entryId])`
- `@@index([claimId])`

### `FinanceLog`

> Protokoll aller Änderungen an Buchungen und Auslagen.

| Feld        | Typ               | Attribute / Beschreibung                                                             |
| ----------- | ----------------- | ------------------------------------------------------------------------------------ |
| `id`        | `String`          | @id @default(cuid())                                                                 |
| `entryId`   | `String?`         |                                                                                      |
| `claimId`   | `String?`         |                                                                                      |
| `actorId`   | `String?`         |                                                                                      |
| `action`    | `String`          |                                                                                      |
| `data`      | `Json?`           |                                                                                      |
| `createdAt` | `DateTime`        | @default(now())                                                                      |
| `entry`     | → `FinanceEntry?` | @relation(fields: [entryId], references: [id], onDelete: Cascade)                    |
| `claim`     | → `ExpenseClaim?` | @relation(fields: [claimId], references: [id], onDelete: Cascade)                    |
| `actor`     | → `User?`         | @relation("FinanceLogActor", fields: [actorId], references: [id], onDelete: SetNull) |

- `@@index([entryId])`
- `@@index([claimId])`

## Dateien, Issues, Aufgaben

### `FileLibraryFolder`

| Feld               | Typ                           | Attribute / Beschreibung                                                                           |
| ------------------ | ----------------------------- | -------------------------------------------------------------------------------------------------- |
| `id`               | `String`                      | @id @default(cuid())                                                                               |
| `parentId`         | `String?`                     |                                                                                                    |
| `name`             | `String`                      |                                                                                                    |
| `description`      | `String?`                     |                                                                                                    |
| `allowAllView`     | `Boolean`                     | @default(true)                                                                                     |
| `allowAllDownload` | `Boolean`                     | @default(true)                                                                                     |
| `allowAllUpload`   | `Boolean`                     | @default(false)                                                                                    |
| `createdAt`        | `DateTime`                    | @default(now())                                                                                    |
| `updatedAt`        | `DateTime`                    | @updatedAt                                                                                         |
| `createdById`      | `String?`                     |                                                                                                    |
| `parent`           | → `FileLibraryFolder?`        | @relation("FileLibraryFolderHierarchy", fields: [parentId], references: [id], onDelete: Cascade)   |
| `children`         | → `FileLibraryFolder[]`       | @relation("FileLibraryFolderHierarchy")                                                            |
| `createdBy`        | → `User?`                     | @relation("FileLibraryFoldersCreated", fields: [createdById], references: [id], onDelete: SetNull) |
| `files`            | → `FileLibraryItem[]`         |                                                                                                    |
| `accessRules`      | → `FileLibraryFolderAccess[]` |                                                                                                    |

- `@@index([parentId])`

### `FileLibraryItem`

| Feld           | Typ                   | Attribute / Beschreibung                                                                           |
| -------------- | --------------------- | -------------------------------------------------------------------------------------------------- |
| `id`           | `String`              | @id @default(cuid())                                                                               |
| `folderId`     | `String`              |                                                                                                    |
| `fileName`     | `String`              |                                                                                                    |
| `mimeType`     | `String`              |                                                                                                    |
| `fileSize`     | `Int`                 |                                                                                                    |
| `data`         | `Bytes`               |                                                                                                    |
| `description`  | `String?`             |                                                                                                    |
| `uploadedById` | `String?`             |                                                                                                    |
| `createdAt`    | `DateTime`            | @default(now())                                                                                    |
| `updatedAt`    | `DateTime`            | @updatedAt                                                                                         |
| `folder`       | → `FileLibraryFolder` | @relation(fields: [folderId], references: [id], onDelete: Cascade)                                 |
| `uploadedBy`   | → `User?`             | @relation("FileLibraryItemsUploaded", fields: [uploadedById], references: [id], onDelete: SetNull) |

- `@@index([folderId, createdAt])`

### `FileLibraryFolderAccess`

| Feld         | Typ                                  | Attribute / Beschreibung                                            |
| ------------ | ------------------------------------ | ------------------------------------------------------------------- |
| `id`         | `String`                             | @id @default(cuid())                                                |
| `folderId`   | `String`                             |                                                                     |
| `accessType` | `FileLibraryAccessType` (enum)       |                                                                     |
| `targetType` | `FileLibraryAccessTargetType` (enum) |                                                                     |
| `systemRole` | `Role?` (enum)                       |                                                                     |
| `appRoleId`  | `String?`                            |                                                                     |
| `folder`     | → `FileLibraryFolder`                | @relation(fields: [folderId], references: [id], onDelete: Cascade)  |
| `appRole`    | → `AppRole?`                         | @relation(fields: [appRoleId], references: [id], onDelete: Cascade) |

- `@@unique([folderId, accessType, systemRole, appRoleId])`
- `@@index([folderId, accessType])`

### `Issue`

| Feld             | Typ                      | Attribute / Beschreibung                                                                |
| ---------------- | ------------------------ | --------------------------------------------------------------------------------------- |
| `id`             | `String`                 | @id @default(cuid())                                                                    |
| `title`          | `String`                 |                                                                                         |
| `description`    | `String`                 |                                                                                         |
| `category`       | `IssueCategory` (enum)   | @default(general)                                                                       |
| `status`         | `IssueStatus` (enum)     | @default(open)                                                                          |
| `priority`       | `IssuePriority` (enum)   | @default(medium)                                                                        |
| `visibility`     | `IssueVisibility` (enum) | @default(public)                                                                        |
| `createdAt`      | `DateTime`               | @default(now())                                                                         |
| `updatedAt`      | `DateTime`               | @updatedAt                                                                              |
| `lastActivityAt` | `DateTime`               | @default(now())                                                                         |
| `resolvedAt`     | `DateTime?`              |                                                                                         |
| `createdById`    | `String?`                |                                                                                         |
| `updatedById`    | `String?`                |                                                                                         |
| `createdBy`      | → `User?`                | @relation("IssueCreatedBy", fields: [createdById], references: [id], onDelete: SetNull) |
| `updatedBy`      | → `User?`                | @relation("IssueUpdatedBy", fields: [updatedById], references: [id])                    |
| `comments`       | → `IssueComment[]`       |                                                                                         |

- `@@index([status, lastActivityAt])`
- `@@index([category])`
- `@@index([createdById])`
- `@@index([visibility])`

### `IssueComment`

| Feld        | Typ        | Attribute / Beschreibung                                                                  |
| ----------- | ---------- | ----------------------------------------------------------------------------------------- |
| `id`        | `String`   | @id @default(cuid())                                                                      |
| `issueId`   | `String`   |                                                                                           |
| `authorId`  | `String`   |                                                                                           |
| `body`      | `String`   |                                                                                           |
| `createdAt` | `DateTime` | @default(now())                                                                           |
| `updatedAt` | `DateTime` | @updatedAt                                                                                |
| `issue`     | → `Issue`  | @relation(fields: [issueId], references: [id], onDelete: Cascade)                         |
| `author`    | → `User`   | @relation("IssueCommentAuthor", fields: [authorId], references: [id], onDelete: Restrict) |

- `@@index([issueId])`

### `Task` (entfernt)

Das Modell ist nicht mehr im Schema. Aufgaben eines Gewerks: `DepartmentTask`.

| Feld          | Typ                 | Attribute / Beschreibung                                          |
| ------------- | ------------------- | ----------------------------------------------------------------- |
| `id`          | `String`            | @id @default(cuid())                                              |
| `title`       | `String`            |                                                                   |
| `description` | `String?`           |                                                                   |
| `assigneeId`  | `String?`           |                                                                   |
| `status`      | `TaskStatus` (enum) | @default(todo)                                                    |
| `labels`      | `Json`              |                                                                   |
| `dueAt`       | `DateTime?`         |                                                                   |
| `assignee`    | → `User?`           | @relation("TaskAssignee", fields: [assigneeId], references: [id]) |

### `Announcement`

| Feld          | Typ               | Attribute / Beschreibung |
| ------------- | ----------------- | ------------------------ |
| `id`          | `String`          | @id @default(cuid())     |
| `audience`    | `Audience` (enum) |                          |
| `body`        | `String`          |                          |
| `attachments` | `Json?`           |                          |
| `createdAt`   | `DateTime`        | @default(now())          |

## Inventar, Tickets & Offline-Sync

### `Ticket`

| Feld         | Typ                   | Attribute / Beschreibung |
| ------------ | --------------------- | ------------------------ |
| `id`         | `String`              | @id @default(cuid())     |
| `code`       | `String`              | @unique                  |
| `eventId`    | `String`              |                          |
| `holderName` | `String?`             |                          |
| `status`     | `TicketStatus` (enum) | @default(unused)         |
| `createdAt`  | `DateTime`            | @default(now())          |
| `updatedAt`  | `DateTime`            | @updatedAt               |
| `scanEvents` | → `TicketScanEvent[]` |                          |

- `@@index([eventId])`

### `TicketScanEvent`

| Feld               | Typ                   | Attribute / Beschreibung                                           |
| ------------------ | --------------------- | ------------------------------------------------------------------ |
| `id`               | `String`              | @id @default(cuid())                                               |
| `ticketId`         | `String`              |                                                                    |
| `code`             | `String`              |                                                                    |
| `statusBefore`     | `TicketStatus` (enum) |                                                                    |
| `statusAfter`      | `TicketStatus` (enum) |                                                                    |
| `source`           | `String?`             |                                                                    |
| `occurredAt`       | `DateTime`            |                                                                    |
| `dedupeKey`        | `String?`             | @unique                                                            |
| `serverSeq`        | `Int?`                |                                                                    |
| `processedAt`      | `DateTime?`           |                                                                    |
| `provisional`      | `Boolean`             | @default(false)                                                    |
| `clientId`         | `String?`             |                                                                    |
| `clientMutationId` | `String?`             |                                                                    |
| `createdAt`        | `DateTime`            | @default(now())                                                    |
| `updatedAt`        | `DateTime`            | @updatedAt                                                         |
| `ticket`           | → `Ticket`            | @relation(fields: [ticketId], references: [id], onDelete: Cascade) |

- `@@index([ticketId, occurredAt])`

### `SyncEvent`

| Feld               | Typ                | Attribute / Beschreibung                                                                 |
| ------------------ | ------------------ | ---------------------------------------------------------------------------------------- |
| `id`               | `String`           | @id @default(cuid())                                                                     |
| `scope`            | `SyncScope` (enum) |                                                                                          |
| `clientId`         | `String`           |                                                                                          |
| `clientMutationId` | `String`           |                                                                                          |
| `dedupeKey`        | `String?`          |                                                                                          |
| `type`             | `String`           |                                                                                          |
| `payload`          | `Json`             |                                                                                          |
| `occurredAt`       | `DateTime`         |                                                                                          |
| `serverSeq`        | `Int`              | @unique @default(autoincrement())                                                        |
| `createdAt`        | `DateTime`         | @default(now())                                                                          |
| `updatedAt`        | `DateTime`         | @updatedAt                                                                               |
| `mutation`         | → `SyncMutation?`  | @relation(fields: [clientMutationId], references: [clientMutationId], onDelete: Cascade) |

- `@@index([scope, serverSeq])`
- `@@index([scope, dedupeKey])`
- `@@index([scope, occurredAt])`

### `SyncMutation`

| Feld               | Typ                | Attribute / Beschreibung |
| ------------------ | ------------------ | ------------------------ |
| `clientMutationId` | `String`           | @id                      |
| `clientId`         | `String`           |                          |
| `scope`            | `SyncScope` (enum) |                          |
| `eventCount`       | `Int`              |                          |
| `firstServerSeq`   | `Int?`             |                          |
| `lastServerSeq`    | `Int?`             |                          |
| `acknowledgedSeq`  | `Int`              |                          |
| `createdAt`        | `DateTime`         | @default(now())          |
| `updatedAt`        | `DateTime`         | @updatedAt               |
| `events`           | → `SyncEvent[]`    |                          |

- `@@index([scope, clientId])`

## Website & Einstellungen (Singletons)

### `ShowMilestone`

> Frist im Produktionsplan, relativ zu Premiere, Endprobenwoche oder einem anderen Meilenstein.

| Feld                | Typ                             | Attribute / Beschreibung                                                                          |
| ------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------- |
| `id`                | `String`                        | @id @default(cuid())                                                                              |
| `showId`            | `String`                        |                                                                                                   |
| `departmentId`      | `String?`                       | Verantwortliches Gewerk.                                                                          |
| `title`             | `String`                        |                                                                                                   |
| `description`       | `String?`                       |                                                                                                   |
| `kind`              | `MilestoneKind` (enum)          | @default(milestone)                                                                               |
| `anchorType`        | `MilestoneAnchor` (enum)        | @default(premiere)                                                                                |
| `anchorMilestoneId` | `String?`                       |                                                                                                   |
| `offsetDays`        | `Int`                           | @default(0)                                                                                       |
| `fixedDate`         | `DateTime?`                     |                                                                                                   |
| `dueAt`             | `DateTime?`                     | Aus Anker + Offset berechnet und gespeichert.                                                     |
| `doneAt`            | `DateTime?`                     |                                                                                                   |
| `doneById`          | `String?`                       |                                                                                                   |
| `calendarEventId`   | `String?`                       | @unique                                                                                           |
| `position`          | `Int`                           | @default(0)                                                                                       |
| `createdAt`         | `DateTime`                      | @default(now())                                                                                   |
| `updatedAt`         | `DateTime`                      | @updatedAt                                                                                        |
| `show`              | → `Show`                        | @relation(fields: [showId], references: [id], onDelete: Cascade)                                  |
| `department`        | → `Department?`                 | @relation(fields: [departmentId], references: [id], onDelete: SetNull)                            |
| `anchorMilestone`   | → `ShowMilestone?`              | @relation("MilestoneAnchorRef", fields: [anchorMilestoneId], references: [id], onDelete: SetNull) |
| `anchoredBy`        | → `ShowMilestone[]`             | @relation("MilestoneAnchorRef")                                                                   |
| `doneBy`            | → `User?`                       | @relation("ShowMilestoneDoneBy", fields: [doneById], references: [id], onDelete: SetNull)         |
| `calendarEvent`     | → `CalendarEvent?`              | @relation(fields: [calendarEventId], references: [id], onDelete: SetNull)                         |
| `successors`        | → `MilestoneDependency[]`       | @relation("MilestoneDependencyFrom")                                                              |
| `predecessors`      | → `MilestoneDependency[]`       | @relation("MilestoneDependencyTo")                                                                |
| `reminders`         | → `MilestoneReminderDispatch[]` |                                                                                                   |

- `@@index([showId, dueAt])`
- `@@index([departmentId])`

### `PlanTemplate`

> Produktionsübergreifende Vorlage eines Plans (Jahresvorlage). `items` siehe `src/lib/planning/templates.ts`.

| Feld          | Typ        | Attribute / Beschreibung                                                                       |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `id`          | `String`   | @id @default(cuid())                                                                           |
| `name`        | `String`   |                                                                                                |
| `items`       | `Json`     |                                                                                                |
| `createdById` | `String?`  |                                                                                                |
| `createdAt`   | `DateTime` | @default(now())                                                                                |
| `updatedAt`   | `DateTime` | @updatedAt                                                                                     |
| `createdBy`   | → `User?`  | @relation("PlanTemplateCreatedBy", fields: [createdById], references: [id], onDelete: SetNull) |

### `MilestoneReminderDispatch`

> Bereits verschickte Fristerinnerung je Meilenstein und Stufe (`d7`, `d2`, `overdue`, `critical`).

| Feld          | Typ               | Attribute / Beschreibung                                              |
| ------------- | ----------------- | --------------------------------------------------------------------- |
| `id`          | `String`          | @id @default(cuid())                                                  |
| `milestoneId` | `String`          |                                                                       |
| `stage`       | `String`          |                                                                       |
| `sentAt`      | `DateTime`        | @default(now())                                                       |
| `milestone`   | → `ShowMilestone` | @relation(fields: [milestoneId], references: [id], onDelete: Cascade) |

- `@@unique([milestoneId, stage])`

### `MilestoneDependency`

> „from“ fertig + lagDays ≤ „to“ fällig.

| Feld      | Typ               | Attribute / Beschreibung                                                                    |
| --------- | ----------------- | ------------------------------------------------------------------------------------------- |
| `id`      | `String`          | @id @default(cuid())                                                                        |
| `fromId`  | `String`          |                                                                                             |
| `toId`    | `String`          |                                                                                             |
| `lagDays` | `Int`             | @default(0)                                                                                 |
| `from`    | → `ShowMilestone` | @relation("MilestoneDependencyFrom", fields: [fromId], references: [id], onDelete: Cascade) |
| `to`      | → `ShowMilestone` | @relation("MilestoneDependencyTo", fields: [toId], references: [id], onDelete: Cascade)     |

- `@@unique([fromId, toId])`
- `@@index([toId])`

### `DepartmentTemplate`

> Globale Vorlage für Gewerke. Pro Produktion werden daraus `Department`-Einträge erzeugt.

| Feld                    | Typ                      | Attribute / Beschreibung                                                                                                         |
| ----------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `id`                    | `String`                 | @id @default(cuid())                                                                                                             |
| `slug`                  | `String`                 | @unique                                                                                                                          |
| `name`                  | `String`                 |                                                                                                                                  |
| `description`           | `String?`                |                                                                                                                                  |
| `color`                 | `String?`                |                                                                                                                                  |
| `preferenceCodes`       | `String[]`               | @default([]) Onboarding-Wunsch-Codes (z. B. `crew_costume`), die zu diesem Gewerk führen.                                        |
| `onboardingVisible`     | `Boolean`                | @default(true) Im Onboarding, Rückkehrer-Wizard und Profil als Gewerks-Wunsch anbieten.                                          |
| `onboardingDescription` | `String?`                | Kurztext für das Onboarding (was macht man hier); sonst `description`.                                                           |
| `requiresJoinApproval`  | `Boolean`                | @default(false)                                                                                                                  |
| `modules`               | `String[]`               | @default(["board", "events", "files"]) Bausteine des Portals: board \| events \| files \| requirements \| budget \| measurements |
| `icon`                  | `String?`                |                                                                                                                                  |
| `sortOrder`             | `Int`                    | @default(0)                                                                                                                      |
| `archivedAt`            | `DateTime?`              |                                                                                                                                  |
| `createdAt`             | `DateTime`               | @default(now())                                                                                                                  |
| `updatedAt`             | `DateTime`               | @updatedAt                                                                                                                       |
| `departments`           | → `Department[]`         |                                                                                                                                  |
| `permissions`           | → `TemplatePermission[]` |                                                                                                                                  |

### `TemplatePermission`

> Standardrecht einer Blaupause für eine Rolle im Gewerk; Gewerke erben es.

| Feld           | Typ                               | Attribute / Beschreibung                                               |
| -------------- | --------------------------------- | ---------------------------------------------------------------------- |
| `id`           | `String`                          | @id @default(cuid())                                                   |
| `templateId`   | `String`                          |                                                                        |
| `permissionId` | `String`                          |                                                                        |
| `role`         | `DepartmentMembershipRole` (enum) |                                                                        |
| `template`     | → `DepartmentTemplate`            | @relation(fields: [templateId], references: [id], onDelete: Cascade)   |
| `permission`   | → `Permission`                    | @relation(fields: [permissionId], references: [id], onDelete: Cascade) |

- `@@unique([templateId, permissionId, role])`
- `@@index([permissionId])`

### `DepartmentBoardColumn`

> Spalte im Aufgaben-Board eines Gewerks. `status` bestimmt, welcher Aufgabenstatus daraus folgt (für Zähler und ältere Ansichten).

| Feld           | Typ                 | Attribute / Beschreibung                                               |
| -------------- | ------------------- | ---------------------------------------------------------------------- |
| `id`           | `String`            | @id @default(cuid())                                                   |
| `departmentId` | `String`            |                                                                        |
| `name`         | `String`            |                                                                        |
| `position`     | `Int`               | @default(0)                                                            |
| `status`       | `TaskStatus` (enum) | @default(doing)                                                        |
| `createdAt`    | `DateTime`          | @default(now())                                                        |
| `updatedAt`    | `DateTime`          | @updatedAt                                                             |
| `department`   | → `Department`      | @relation(fields: [departmentId], references: [id], onDelete: Cascade) |

- `@@index([departmentId, position])`

### `DepartmentTaskComment`

| Feld        | Typ                | Attribute / Beschreibung                                                                          |
| ----------- | ------------------ | ------------------------------------------------------------------------------------------------- |
| `id`        | `String`           | @id @default(cuid())                                                                              |
| `taskId`    | `String`           |                                                                                                   |
| `authorId`  | `String?`          |                                                                                                   |
| `body`      | `String`           |                                                                                                   |
| `createdAt` | `DateTime`         | @default(now())                                                                                   |
| `task`      | → `DepartmentTask` | @relation(fields: [taskId], references: [id], onDelete: Cascade)                                  |
| `author`    | → `User?`          | @relation("DepartmentTaskCommentAuthor", fields: [authorId], references: [id], onDelete: SetNull) |

- `@@index([taskId, createdAt])`

### `ShowAct`

> Akt eines Stücks mit optionalem Titel („Akt 2 – Phantásien“).

| Feld        | Typ        | Attribute / Beschreibung                                         |
| ----------- | ---------- | ---------------------------------------------------------------- |
| `id`        | `String`   | @id @default(cuid())                                             |
| `showId`    | `String`   |                                                                  |
| `number`    | `Int`      |                                                                  |
| `title`     | `String?`  |                                                                  |
| `createdAt` | `DateTime` | @default(now())                                                  |
| `updatedAt` | `DateTime` | @updatedAt                                                       |
| `show`      | → `Show`   | @relation(fields: [showId], references: [id], onDelete: Cascade) |

- `@@unique([showId, number])`

### `WebsiteTheme`

| Feld          | Typ                   | Attribute / Beschreibung |
| ------------- | --------------------- | ------------------------ |
| `id`          | `String`              | @id @default(cuid())     |
| `name`        | `String`              |                          |
| `description` | `String?`             |                          |
| `tokens`      | `Json`                |                          |
| `isDefault`   | `Boolean`             | @default(false)          |
| `createdAt`   | `DateTime`            | @default(now())          |
| `updatedAt`   | `DateTime`            | @updatedAt               |
| `settings`    | → `WebsiteSettings[]` |                          |

### `WebsiteSettings`

| Feld             | Typ               | Attribute / Beschreibung                                          |
| ---------------- | ----------------- | ----------------------------------------------------------------- |
| `id`             | `String`          | @id @default("public")                                            |
| `siteTitle`      | `String`          | @default("Sommertheater im Schlosspark")                          |
| `colorMode`      | `String`          | @default("dark")                                                  |
| `pageVisibility` | `Json?`           |                                                                   |
| `themeId`        | `String?`         |                                                                   |
| `createdAt`      | `DateTime`        | @default(now())                                                   |
| `updatedAt`      | `DateTime`        | @updatedAt                                                        |
| `theme`          | → `WebsiteTheme?` | @relation(fields: [themeId], references: [id], onDelete: SetNull) |

- `@@index([themeId])`

### `SperrlisteSettings`

| Feld                           | Typ         | Attribute / Beschreibung |
| ------------------------------ | ----------- | ------------------------ |
| `id`                           | `String`    | @id @default("default")  |
| `holidaySourceMode`            | `String`    | @default("default")      |
| `holidaySourceUrl`             | `String?`   |                          |
| `holidaySourceStatus`          | `String`    | @default("unknown")      |
| `holidaySourceMessage`         | `String?`   |                          |
| `holidaySourceCheckedAt`       | `DateTime?` |                          |
| `publicHolidaySourceMode`      | `String`    | @default("default")      |
| `publicHolidaySourceUrl`       | `String?`   |                          |
| `publicHolidaySourceStatus`    | `String`    | @default("unknown")      |
| `publicHolidaySourceMessage`   | `String?`   |                          |
| `publicHolidaySourceCheckedAt` | `DateTime?` |                          |
| `freezeDays`                   | `Int`       | @default(7)              |
| `preferredWeekdays`            | `Json?`     |                          |
| `exceptionWeekdays`            | `Json?`     |                          |
| `createdAt`                    | `DateTime`  | @default(now())          |
| `updatedAt`                    | `DateTime`  | @updatedAt               |

### `ServerSettings`

| Feld                          | Typ         | Attribute / Beschreibung                                                                                                       |
| ----------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `id`                          | `String`    | @id @default("default")                                                                                                        |
| `mailHost`                    | `String?`   |                                                                                                                                |
| `mailPort`                    | `Int`       | @default(587)                                                                                                                  |
| `mailSecure`                  | `Boolean`   | @default(false)                                                                                                                |
| `mailUsername`                | `String?`   |                                                                                                                                |
| `mailPassword`                | `String?`   |                                                                                                                                |
| `mailFromAddress`             | `String?`   |                                                                                                                                |
| `mailFromName`                | `String?`   |                                                                                                                                |
| `mailReplyTo`                 | `String?`   |                                                                                                                                |
| `createdAt`                   | `DateTime`  | @default(now())                                                                                                                |
| `updatedAt`                   | `DateTime`  | @updatedAt                                                                                                                     |
| `parentalConsentData`         | `Bytes?`    |                                                                                                                                |
| `parentalConsentName`         | `String?`   |                                                                                                                                |
| `parentalConsentMime`         | `String?`   |                                                                                                                                |
| `parentalConsentSize`         | `Int?`      |                                                                                                                                |
| `parentalConsentUploadedAt`   | `DateTime?` |                                                                                                                                |
| `parentalConsentUploadedById` | `String?`   |                                                                                                                                |
| `parentalConsentUploadedBy`   | → `User?`   | @relation("ServerSettingsParentalConsentUploader", fields: [parentalConsentUploadedById], references: [id], onDelete: SetNull) |

### `SeasonResetSettings`

| Feld             | Typ        | Attribute / Beschreibung |
| ---------------- | ---------- | ------------------------ |
| `id`             | `String`   | @id @default("default")  |
| `protectedRoles` | `Json?`    |                          |
| `createdAt`      | `DateTime` | @default(now())          |
| `updatedAt`      | `DateTime` | @updatedAt               |

### `RecipeRevision`

> Änderungshistorie (Wiki-Prinzip): Stand eines Rezepts vor einer Änderung.

| Feld         | Typ        | Attribute / Beschreibung                                                                       |
| ------------ | ---------- | ---------------------------------------------------------------------------------------------- |
| `id`         | `String`   | @id @default(cuid())                                                                           |
| `recipeId`   | `String`   |                                                                                                |
| `version`    | `Int`      | Versionsnummer des gesicherten Stands.                                                         |
| `snapshot`   | `Json`     | Titel, Beschreibung, Portionen, Schritte, Tags, Quelle, Zeiten und Zutatenzeilen.              |
| `editedById` | `String?`  | Wer den gesicherten Stand erstellt hatte.                                                      |
| `createdAt`  | `DateTime` | @default(now())                                                                                |
| `recipe`     | → `Recipe` | @relation(fields: [recipeId], references: [id], onDelete: Cascade)                             |
| `editedBy`   | → `User?`  | @relation("RecipeRevisionEditedBy", fields: [editedById], references: [id], onDelete: SetNull) |

- `@@unique([recipeId, version])`

### `EventNote`

> Eintrag im Probenprotokoll: Notiz, Entscheidung oder Aufgabe (für Person, Figur oder Gewerk).

| Feld         | Typ                     | Attribute / Beschreibung                                                                |
| ------------ | ----------------------- | --------------------------------------------------------------------------------------- |
| `id`         | `String`                | @id @default(cuid())                                                                    |
| `eventId`    | `String`                |                                                                                         |
| `blockId`    | `String?`               |                                                                                         |
| `type`       | `EventNoteType` (enum)  | @default(NOTE)                                                                          |
| `text`       | `String`                |                                                                                         |
| `authorId`   | `String?`               |                                                                                         |
| `dueAt`      | `DateTime?`             |                                                                                         |
| `doneAt`     | `DateTime?`             |                                                                                         |
| `editedAt`   | `DateTime?`             |                                                                                         |
| `editedById` | `String?`               |                                                                                         |
| `createdAt`  | `DateTime`              | @default(now())                                                                         |
| `updatedAt`  | `DateTime`              | @updatedAt                                                                              |
| `event`      | → `CalendarEvent`       | @relation(fields: [eventId], references: [id], onDelete: Cascade)                       |
| `block`      | → `EventBlock?`         | @relation(fields: [blockId], references: [id], onDelete: SetNull)                       |
| `author`     | → `User?`               | @relation("EventNoteAuthor", fields: [authorId], references: [id], onDelete: SetNull)   |
| `editedBy`   | → `User?`               | @relation("EventNoteEditor", fields: [editedById], references: [id], onDelete: SetNull) |
| `assignees`  | → `EventNoteAssignee[]` |                                                                                         |
| `media`      | → `EventMedia[]`        |                                                                                         |

- `@@index([eventId, createdAt])`

### `EventGuest`

> Gast ohne Konto, der bei einer Probe dabei war.

| Feld        | Typ               | Attribute / Beschreibung                                          |
| ----------- | ----------------- | ----------------------------------------------------------------- |
| `id`        | `String`          | @id @default(cuid())                                              |
| `eventId`   | `String`          |                                                                   |
| `name`      | `String`          |                                                                   |
| `createdAt` | `DateTime`        | @default(now())                                                   |
| `event`     | → `CalendarEvent` | @relation(fields: [eventId], references: [id], onDelete: Cascade) |

- `@@index([eventId])`

### `EventBlock`

> Baustein eines Termins in Reihenfolge, optional mit Uhrzeit und Raum (auch parallel); nach dem Termin mit Ergebnis.

| Feld           | Typ                             | Attribute / Beschreibung                                                                        |
| -------------- | ------------------------------- | ----------------------------------------------------------------------------------------------- |
| `id`           | `String`                        | @id @default(cuid())                                                                            |
| `eventId`      | `String`                        |                                                                                                 |
| `type`         | `EventBlockType` (enum)         | @default(SCENE)                                                                                 |
| `sceneId`      | `String?`                       |                                                                                                 |
| `departmentId` | `String?`                       |                                                                                                 |
| `title`        | `String?`                       |                                                                                                 |
| `description`  | `String?`                       |                                                                                                 |
| `location`     | `String?`                       |                                                                                                 |
| `order`        | `Int`                           | @default(0)                                                                                     |
| `startsAt`     | `DateTime?`                     |                                                                                                 |
| `endsAt`       | `DateTime?`                     |                                                                                                 |
| `outcome`      | `SceneRehearsalOutcome?` (enum) |                                                                                                 |
| `note`         | `String?`                       |                                                                                                 |
| `actualStart`  | `DateTime?`                     | Probenmodus: tatsächliche Zeiten und Reihenfolge; spontan hinzugefügte Punkte sind `unplanned`. |
| `actualEnd`    | `DateTime?`                     |                                                                                                 |
| `actualOrder`  | `Int?`                          |                                                                                                 |
| `unplanned`    | `Boolean`                       | @default(false)                                                                                 |
| `event`        | → `CalendarEvent`               | @relation(fields: [eventId], references: [id], onDelete: Cascade)                               |
| `scene`        | → `Scene?`                      | @relation(fields: [sceneId], references: [id], onDelete: Cascade)                               |
| `department`   | → `Department?`                 | @relation(fields: [departmentId], references: [id], onDelete: Cascade)                          |
| `notes`        | → `EventNote[]`                 |                                                                                                 |

- `@@unique([eventId, sceneId])`
- `@@index([sceneId])`
- `@@index([departmentId])`

### `EventAudienceRule`

| Feld        | Typ                         | Attribute / Beschreibung                                          |
| ----------- | --------------------------- | ----------------------------------------------------------------- |
| `id`        | `String`                    | @id @default(cuid())                                              |
| `eventId`   | `String`                    |                                                                   |
| `type`      | `AudienceRuleType` (enum)   |                                                                   |
| `targetId`  | `String?`                   | departmentId / characterId / sceneId / userId, je nach Typ        |
| `level`     | `ParticipationLevel` (enum) | @default(REQUIRED)                                                |
| `sortOrder` | `Int`                       | @default(0)                                                       |
| `event`     | → `CalendarEvent`           | @relation(fields: [eventId], references: [id], onDelete: Cascade) |

- `@@index([eventId])`

### `InventoryArea`

> Lagerbereich (Technik, Kostüm, …) mit eigenem Code-Präfix.

| Feld                | Typ                      | Attribute / Beschreibung                                                                        |
| ------------------- | ------------------------ | ----------------------------------------------------------------------------------------------- |
| `id`                | `String`                 | @id @default(cuid())                                                                            |
| `name`              | `String`                 |                                                                                                 |
| `prefix`            | `String`                 | @unique                                                                                         |
| `description`       | `String?`                |                                                                                                 |
| `sortOrder`         | `Int`                    | @default(0)                                                                                     |
| `nextNumber`        | `Int`                    | @default(1) Nächste Typnummer (Code `T-42-3`: Bereich-Typ-Exemplar).                            |
| `inspectionDefault` | `Boolean`                | @default(false) Neue Objekte dieses Bereichs sind standardmäßig prüfpflichtig (Elektroprüfung). |
| `createdAt`         | `DateTime`               | @default(now())                                                                                 |
| `updatedAt`         | `DateTime`               | @updatedAt                                                                                      |
| `categories`        | → `InventoryCategory[]`  |                                                                                                 |
| `fields`            | → `InventoryFieldDef[]`  |                                                                                                 |
| `products`          | → `InventoryProduct[]`   |                                                                                                 |
| `assets`            | → `InventoryAsset[]`     |                                                                                                 |
| `stocktakes`        | → `InventoryStocktake[]` |                                                                                                 |

### `InventoryCategory`

> Kategorie als Baum je Bereich, z. B. Ton › Mikrofone › Kondensator.

| Feld        | Typ                                  | Attribute / Beschreibung                                                                     |
| ----------- | ------------------------------------ | -------------------------------------------------------------------------------------------- |
| `id`        | `String`                             | @id @default(cuid())                                                                         |
| `areaId`    | `String`                             |                                                                                              |
| `parentId`  | `String?`                            |                                                                                              |
| `name`      | `String`                             |                                                                                              |
| `sortOrder` | `Int`                                | @default(0)                                                                                  |
| `area`      | → `InventoryArea`                    | @relation(fields: [areaId], references: [id], onDelete: Cascade)                             |
| `parent`    | → `InventoryCategory?`               | @relation("InventoryCategoryTree", fields: [parentId], references: [id], onDelete: Restrict) |
| `children`  | → `InventoryCategory[]`              | @relation("InventoryCategoryTree")                                                           |
| `fields`    | → `InventoryFieldDef[]`              |                                                                                              |
| `overrides` | → `InventoryCategoryFieldOverride[]` |                                                                                              |
| `products`  | → `InventoryProduct[]`               |                                                                                              |

- `@@unique([areaId, parentId, name])`
- `@@index([parentId])`

### `InventoryCategoryFieldOverride`

> Abweichung eines geerbten Merkmals ab einer Kategorie (gilt auch für Unterkategorien): ausblenden oder Pflicht ändern. Bezieht sich auf den Merkmalschlüssel (je Bereich eindeutig).

| Feld         | Typ                   | Attribute / Beschreibung                                             |
| ------------ | --------------------- | -------------------------------------------------------------------- |
| `id`         | `String`              | @id @default(cuid())                                                 |
| `categoryId` | `String`              |                                                                      |
| `key`        | `String`              |                                                                      |
| `hidden`     | `Boolean`             | @default(false)                                                      |
| `required`   | `Boolean?`            |                                                                      |
| `category`   | → `InventoryCategory` | @relation(fields: [categoryId], references: [id], onDelete: Cascade) |

- `@@unique([categoryId, key])`

### `InventoryTag`

> Freie Schlagworte an Artikeltypen für Querliegendes (Epoche, Farbe, „DMX“).

| Feld        | Typ                    | Attribute / Beschreibung |
| ----------- | ---------------------- | ------------------------ |
| `id`        | `String`               | @id @default(cuid())     |
| `name`      | `String`               | @unique                  |
| `color`     | `String?`              |                          |
| `createdAt` | `DateTime`             | @default(now())          |
| `products`  | → `InventoryProduct[]` |                          |

### `InventoryFieldDef`

> Merkmal eines Bereichs (gilt für alle Artikel darin) oder einer Kategorie (gilt auch für alle Unterkategorien). Genau eins von `areaId`/`categoryId` ist gesetzt. Werte stehen in `InventoryProduct.specs`.

| Feld          | Typ                         | Attribute / Beschreibung                                             |
| ------------- | --------------------------- | -------------------------------------------------------------------- |
| `id`          | `String`                    | @id @default(cuid())                                                 |
| `areaId`      | `String?`                   |                                                                      |
| `categoryId`  | `String?`                   |                                                                      |
| `key`         | `String`                    | Stabiler Schlüssel in `specs`, z. B. „power“.                        |
| `label`       | `String`                    |                                                                      |
| `type`        | `InventoryFieldType` (enum) | @default(text)                                                       |
| `unit`        | `String?`                   |                                                                      |
| `options`     | `String[]`                  | @default([]) Auswahlwerte bei `select`.                              |
| `placeholder` | `String?`                   |                                                                      |
| `required`    | `Boolean`                   | @default(false)                                                      |
| `sortOrder`   | `Int`                       | @default(0)                                                          |
| `area`        | → `InventoryArea?`          | @relation(fields: [areaId], references: [id], onDelete: Cascade)     |
| `category`    | → `InventoryCategory?`      | @relation(fields: [categoryId], references: [id], onDelete: Cascade) |

- `@@unique([areaId, key])`
- `@@unique([categoryId, key])`

### `InventoryProduct`

> Artikeltyp: Stammdaten und Merkmale, die für alle Exemplare gleich sind.

| Feld                       | Typ                             | Attribute / Beschreibung                                                               |
| -------------------------- | ------------------------------- | -------------------------------------------------------------------------------------- |
| `id`                       | `String`                        | @id @default(cuid())                                                                   |
| `publicId`                 | `String`                        | @unique Zufällige, nicht erratbare Kennung für URLs.                                   |
| `areaId`                   | `String`                        |                                                                                        |
| `number`                   | `Int`                           | Typnummer im Bereich – mittlerer Teil des Codes `T-42-3`.                              |
| `nextUnitNumber`           | `Int`                           | @default(1) Nächste Exemplarnummer (letzter Teil des Codes).                           |
| `categoryId`               | `String?`                       |                                                                                        |
| `kind`                     | `InventoryAssetKind` (enum)     | @default(unique) Einzelstück, Mengenartikel oder Kiste/Case – gilt für alle Exemplare. |
| `name`                     | `String`                        |                                                                                        |
| `manufacturer`             | `String?`                       |                                                                                        |
| `model`                    | `String?`                       |                                                                                        |
| `description`              | `String?`                       |                                                                                        |
| `publicNote`               | `String?`                       | Öffentlich sichtbarer Hinweis auf der Scan-Seite.                                      |
| `specs`                    | `Json`                          | @default("{}") Merkmalswerte nach `InventoryFieldDef.key`.                             |
| `unit`                     | `String?`                       |                                                                                        |
| `minQuantity`              | `Int?`                          |                                                                                        |
| `inspectionRequired`       | `Boolean`                       | @default(false)                                                                        |
| `inspectionIntervalMonths` | `Int?`                          |                                                                                        |
| `createdAt`                | `DateTime`                      | @default(now())                                                                        |
| `updatedAt`                | `DateTime`                      | @updatedAt                                                                             |
| `area`                     | → `InventoryArea`               | @relation(fields: [areaId], references: [id], onDelete: Restrict)                      |
| `category`                 | → `InventoryCategory?`          | @relation(fields: [categoryId], references: [id], onDelete: SetNull)                   |
| `assets`                   | → `InventoryAsset[]`            |                                                                                        |
| `photos`                   | → `InventoryPhoto[]`            |                                                                                        |
| `projectLines`             | → `InventoryProjectLine[]`      |                                                                                        |
| `components`               | → `InventoryProductComponent[]` | @relation("InventorySetComponents")                                                    |
| `usedInSets`               | → `InventoryProductComponent[]` | @relation("InventorySetUsage")                                                         |
| `tags`                     | → `InventoryTag[]`              |                                                                                        |

- `@@unique([areaId, number])`
- `@@index([areaId])`
- `@@index([categoryId])`
- `@@index([name])`

### `InventoryLocation`

> Fester Lagerort als Baum: Lager → Raum/Regal → Fach.

| Feld          | Typ                          | Attribute / Beschreibung                                                                     |
| ------------- | ---------------------------- | -------------------------------------------------------------------------------------------- |
| `id`          | `String`                     | @id @default(cuid())                                                                         |
| `code`        | `String`                     | @unique Label-Code des Lagerplatzes, z. B. „L-0007“ – zum Scannen beim Einlagern.            |
| `publicId`    | `String`                     | @unique Zufällige Kennung für QR-Code und URL.                                               |
| `name`        | `String`                     |                                                                                              |
| `description` | `String?`                    |                                                                                              |
| `parentId`    | `String?`                    |                                                                                              |
| `sortOrder`   | `Int`                        | @default(0)                                                                                  |
| `createdAt`   | `DateTime`                   | @default(now())                                                                              |
| `updatedAt`   | `DateTime`                   | @updatedAt                                                                                   |
| `parent`      | → `InventoryLocation?`       | @relation("InventoryLocationTree", fields: [parentId], references: [id], onDelete: Restrict) |
| `children`    | → `InventoryLocation[]`      | @relation("InventoryLocationTree")                                                           |
| `assets`      | → `InventoryAsset[]`         |                                                                                              |
| `stocks`      | → `InventoryStock[]`         |                                                                                              |
| `stocktakes`  | → `InventoryStocktake[]`     |                                                                                              |
| `scans`       | → `InventoryStocktakeScan[]` |                                                                                              |

- `@@index([parentId])`

### `InventoryAsset`

> Exemplar eines Artikeltyps mit eigenem Label, Ort und Zustand. Mengenartikel haben genau ein Exemplar, das die Bestände je Lagerplatz trägt.

| Feld               | Typ                           | Attribute / Beschreibung                                                                                                            |
| ------------------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `id`               | `String`                      | @id @default(cuid())                                                                                                                |
| `code`             | `String`                      | @unique Unveränderlicher Label-Code, z. B. „T-42-3“ (Bereich-Typ-Exemplar, Mengenartikel „T-42“) – lesbar, nur mit Login auflösbar. |
| `unitNumber`       | `Int?`                        | Exemplarnummer im Typ (bei Mengenartikeln leer).                                                                                    |
| `publicId`         | `String`                      | @unique Zufällige, nicht erratbare Kennung für QR-Code und URL.                                                                     |
| `productId`        | `String`                      |                                                                                                                                     |
| `areaId`           | `String`                      | Aus dem Artikeltyp übernommen (unveränderlich) – bestimmt Code-Präfix und Abfragen.                                                 |
| `kind`             | `InventoryAssetKind` (enum)   | @default(unique) Aus dem Artikeltyp übernommen (unveränderlich).                                                                    |
| `status`           | `InventoryAssetStatus` (enum) | @default(available)                                                                                                                 |
| `condition`        | `InventoryCondition` (enum)   | @default(good)                                                                                                                      |
| `label`            | `String?`                     | Zusatz zum Typnamen, z. B. „Kiste 3“ oder „links“.                                                                                  |
| `serialNumber`     | `String?`                     |                                                                                                                                     |
| `internalNote`     | `String?`                     |                                                                                                                                     |
| `locationId`       | `String?`                     |                                                                                                                                     |
| `containerId`      | `String?`                     |                                                                                                                                     |
| `quantity`         | `Int`                         | @default(1) Gesamtmenge (Mengenartikel: Summe der Bestände).                                                                        |
| `acquisitionCost`  | `Decimal?`                    | @db.Decimal(10, 2)                                                                                                                  |
| `purchaseDate`     | `DateTime?`                   |                                                                                                                                     |
| `supplier`         | `String?`                     |                                                                                                                                     |
| `ownership`        | `String?`                     |                                                                                                                                     |
| `lastInspectionAt` | `DateTime?`                   |                                                                                                                                     |
| `nextInspectionAt` | `DateTime?`                   |                                                                                                                                     |
| `lastSeenAt`       | `DateTime?`                   |                                                                                                                                     |
| `labelPrintedAt`   | `DateTime?`                   |                                                                                                                                     |
| `createdAt`        | `DateTime`                    | @default(now())                                                                                                                     |
| `updatedAt`        | `DateTime`                    | @updatedAt                                                                                                                          |
| `product`          | → `InventoryProduct`          | @relation(fields: [productId], references: [id], onDelete: Restrict)                                                                |
| `area`             | → `InventoryArea`             | @relation(fields: [areaId], references: [id], onDelete: Restrict)                                                                   |
| `location`         | → `InventoryLocation?`        | @relation(fields: [locationId], references: [id], onDelete: SetNull)                                                                |
| `container`        | → `InventoryAsset?`           | @relation("InventoryContainment", fields: [containerId], references: [id], onDelete: SetNull)                                       |
| `contents`         | → `InventoryAsset[]`          | @relation("InventoryContainment")                                                                                                   |
| `stocks`           | → `InventoryStock[]`          | @relation("InventoryStockAsset")                                                                                                    |
| `storedStocks`     | → `InventoryStock[]`          | @relation("InventoryStockContainer")                                                                                                |
| `photos`           | → `InventoryPhoto[]`          |                                                                                                                                     |
| `defects`          | → `InventoryDefect[]`         |                                                                                                                                     |
| `inspections`      | → `InventoryInspection[]`     |                                                                                                                                     |
| `events`           | → `InventoryEvent[]`          |                                                                                                                                     |
| `checkoutLines`    | → `InventoryCheckoutLine[]`   |                                                                                                                                     |
| `scans`            | → `InventoryStocktakeScan[]`  | @relation("InventoryScanAsset")                                                                                                     |
| `containerScans`   | → `InventoryStocktakeScan[]`  | @relation("InventoryScanContainer")                                                                                                 |

- `@@index([productId])`
- `@@index([areaId])`
- `@@index([locationId])`
- `@@index([containerId])`
- `@@index([nextInspectionAt])`

### `InventoryStock`

> Bestand eines Mengenartikels an einem Ort oder in einer Kiste.

| Feld          | Typ                    | Attribute / Beschreibung                                                                         |
| ------------- | ---------------------- | ------------------------------------------------------------------------------------------------ |
| `id`          | `String`               | @id @default(cuid())                                                                             |
| `assetId`     | `String`               |                                                                                                  |
| `locationId`  | `String?`              |                                                                                                  |
| `containerId` | `String?`              |                                                                                                  |
| `quantity`    | `Int`                  | @default(0)                                                                                      |
| `updatedAt`   | `DateTime`             | @updatedAt                                                                                       |
| `asset`       | → `InventoryAsset`     | @relation("InventoryStockAsset", fields: [assetId], references: [id], onDelete: Cascade)         |
| `location`    | → `InventoryLocation?` | @relation(fields: [locationId], references: [id], onDelete: SetNull)                             |
| `container`   | → `InventoryAsset?`    | @relation("InventoryStockContainer", fields: [containerId], references: [id], onDelete: SetNull) |

- `@@index([assetId])`
- `@@index([containerId])`

### `InventoryPhoto`

| Feld        | Typ                   | Attribute / Beschreibung                                            |
| ----------- | --------------------- | ------------------------------------------------------------------- |
| `id`        | `String`              | @id @default(cuid())                                                |
| `productId` | `String?`             |                                                                     |
| `assetId`   | `String?`             |                                                                     |
| `defectId`  | `String?`             |                                                                     |
| `data`      | `Bytes`               |                                                                     |
| `mimeType`  | `String`              |                                                                     |
| `sortOrder` | `Int`                 | @default(0)                                                         |
| `createdAt` | `DateTime`            | @default(now())                                                     |
| `product`   | → `InventoryProduct?` | @relation(fields: [productId], references: [id], onDelete: Cascade) |
| `asset`     | → `InventoryAsset?`   | @relation(fields: [assetId], references: [id], onDelete: Cascade)   |
| `defect`    | → `InventoryDefect?`  | @relation(fields: [defectId], references: [id], onDelete: Cascade)  |

- `@@index([productId])`
- `@@index([assetId])`
- `@@index([defectId])`

### `InventoryDefect`

| Feld             | Typ                              | Attribute / Beschreibung                                                                          |
| ---------------- | -------------------------------- | ------------------------------------------------------------------------------------------------- |
| `id`             | `String`                         | @id @default(cuid())                                                                              |
| `assetId`        | `String`                         |                                                                                                   |
| `title`          | `String`                         |                                                                                                   |
| `description`    | `String?`                        |                                                                                                   |
| `severity`       | `InventoryDefectSeverity` (enum) | @default(limited)                                                                                 |
| `status`         | `InventoryDefectStatus` (enum)   | @default(open)                                                                                    |
| `reportedById`   | `String?`                        |                                                                                                   |
| `resolutionNote` | `String?`                        |                                                                                                   |
| `resolvedAt`     | `DateTime?`                      |                                                                                                   |
| `createdAt`      | `DateTime`                       | @default(now())                                                                                   |
| `updatedAt`      | `DateTime`                       | @updatedAt                                                                                        |
| `asset`          | → `InventoryAsset`               | @relation(fields: [assetId], references: [id], onDelete: Cascade)                                 |
| `reportedBy`     | → `User?`                        | @relation("InventoryDefectReporter", fields: [reportedById], references: [id], onDelete: SetNull) |
| `photos`         | → `InventoryPhoto[]`             |                                                                                                   |

- `@@index([assetId, status])`

### `InventoryInspection`

> Prüfung, z. B. Elektroprüfung nach DGUV V3.

| Feld            | Typ                                | Attribute / Beschreibung                                              |
| --------------- | ---------------------------------- | --------------------------------------------------------------------- |
| `id`            | `String`                           | @id @default(cuid())                                                  |
| `assetId`       | `String`                           |                                                                       |
| `kind`          | `String`                           | @default("DGUV V3")                                                   |
| `result`        | `InventoryInspectionResult` (enum) |                                                                       |
| `inspectedAt`   | `DateTime`                         |                                                                       |
| `nextDueAt`     | `DateTime?`                        |                                                                       |
| `inspectorId`   | `String?`                          |                                                                       |
| `inspectorName` | `String?`                          |                                                                       |
| `note`          | `String?`                          |                                                                       |
| `documentData`  | `Bytes?`                           |                                                                       |
| `documentName`  | `String?`                          |                                                                       |
| `documentMime`  | `String?`                          |                                                                       |
| `createdAt`     | `DateTime`                         | @default(now())                                                       |
| `asset`         | → `InventoryAsset`                 | @relation(fields: [assetId], references: [id], onDelete: Cascade)     |
| `inspector`     | → `User?`                          | @relation(fields: [inspectorId], references: [id], onDelete: SetNull) |

- `@@index([assetId, inspectedAt])`

### `InventoryEvent`

> Verlauf je Objekt (nur anhängen).

| Feld        | Typ                | Attribute / Beschreibung                                          |
| ----------- | ------------------ | ----------------------------------------------------------------- |
| `id`        | `String`           | @id @default(cuid())                                              |
| `assetId`   | `String`           |                                                                   |
| `type`      | `String`           |                                                                   |
| `message`   | `String?`          |                                                                   |
| `data`      | `Json?`            |                                                                   |
| `userId`    | `String?`          |                                                                   |
| `createdAt` | `DateTime`         | @default(now())                                                   |
| `asset`     | → `InventoryAsset` | @relation(fields: [assetId], references: [id], onDelete: Cascade) |
| `user`      | → `User?`          | @relation(fields: [userId], references: [id], onDelete: SetNull)  |

- `@@index([assetId, createdAt])`

### `InventoryProductComponent`

> Bestandteil eines Sets, z. B. „1 × Taschensender“ in „Funkstrecke“.

| Feld          | Typ                  | Attribute / Beschreibung                                                                    |
| ------------- | -------------------- | ------------------------------------------------------------------------------------------- |
| `id`          | `String`             | @id @default(cuid())                                                                        |
| `setId`       | `String`             |                                                                                             |
| `componentId` | `String`             |                                                                                             |
| `quantity`    | `Int`                | @default(1)                                                                                 |
| `sortOrder`   | `Int`                | @default(0)                                                                                 |
| `set`         | → `InventoryProduct` | @relation("InventorySetComponents", fields: [setId], references: [id], onDelete: Cascade)   |
| `component`   | → `InventoryProduct` | @relation("InventorySetUsage", fields: [componentId], references: [id], onDelete: Restrict) |

- `@@unique([setId, componentId])`
- `@@index([componentId])`

### `InventoryContact`

> Kunde/Veranstalter für Lager-Projekte.

| Feld            | Typ                    | Attribute / Beschreibung |
| --------------- | ---------------------- | ------------------------ |
| `id`            | `String`               | @id @default(cuid())     |
| `name`          | `String`               |                          |
| `contactPerson` | `String?`              |                          |
| `email`         | `String?`              |                          |
| `phone`         | `String?`              |                          |
| `note`          | `String?`              |                          |
| `createdAt`     | `DateTime`             | @default(now())          |
| `updatedAt`     | `DateTime`             | @updatedAt               |
| `projects`      | → `InventoryProject[]` |                          |

- `@@index([name])`

### `InventoryProject`

> Einsatz mit Material aus dem Lager: Veranstaltung, Verleih oder eigene Produktion.

| Feld         | Typ                             | Attribute / Beschreibung                                                                                                                       |
| ------------ | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`         | `String`                        | @id @default(cuid())                                                                                                                           |
| `publicId`   | `String`                        | @unique Zufällige Kennung für URLs.                                                                                                            |
| `title`      | `String`                        |                                                                                                                                                |
| `status`     | `InventoryProjectStatus` (enum) | @default(request)                                                                                                                              |
| `contactId`  | `String?`                       |                                                                                                                                                |
| `venue`      | `String?`                       |                                                                                                                                                |
| `leadUserId` | `String?`                       |                                                                                                                                                |
| `leadName`   | `String?`                       | Projektleitung ohne Mitgliedskonto.                                                                                                            |
| `showId`     | `String?`                       |                                                                                                                                                |
| `note`       | `String?`                       |                                                                                                                                                |
| `startsOn`   | `DateTime?`                     | @db.Date Belegungszeitraum (frühester Phasenbeginn bis spätestes Phasenende) – aus den Phasen berechnet, für schnelle Überschneidungsabfragen. |
| `endsOn`     | `DateTime?`                     | @db.Date                                                                                                                                       |
| `createdAt`  | `DateTime`                      | @default(now())                                                                                                                                |
| `updatedAt`  | `DateTime`                      | @updatedAt                                                                                                                                     |
| `contact`    | → `InventoryContact?`           | @relation(fields: [contactId], references: [id], onDelete: SetNull)                                                                            |
| `lead`       | → `User?`                       | @relation("InventoryProjectLead", fields: [leadUserId], references: [id], onDelete: SetNull)                                                   |
| `show`       | → `Show?`                       | @relation(fields: [showId], references: [id], onDelete: SetNull)                                                                               |
| `phases`     | → `InventoryProjectPhase[]`     |                                                                                                                                                |
| `lines`      | → `InventoryProjectLine[]`      |                                                                                                                                                |
| `checkouts`  | → `InventoryCheckout[]`         |                                                                                                                                                |

- `@@index([startsOn, endsOn])`
- `@@index([status])`

### `InventoryProjectPhase`

| Feld        | Typ                                | Attribute / Beschreibung                                            |
| ----------- | ---------------------------------- | ------------------------------------------------------------------- |
| `id`        | `String`                           | @id @default(cuid())                                                |
| `projectId` | `String`                           |                                                                     |
| `kind`      | `InventoryProjectPhaseKind` (enum) | @default(event)                                                     |
| `label`     | `String?`                          |                                                                     |
| `startsOn`  | `DateTime`                         | @db.Date                                                            |
| `endsOn`    | `DateTime`                         | @db.Date                                                            |
| `project`   | → `InventoryProject`               | @relation(fields: [projectId], references: [id], onDelete: Cascade) |

- `@@index([projectId])`

### `InventoryProjectLine`

> Bedarf eines Projekts auf Typ-Ebene, z. B. „12 × Source Four“.

| Feld        | Typ                  | Attribute / Beschreibung                                             |
| ----------- | -------------------- | -------------------------------------------------------------------- |
| `id`        | `String`             | @id @default(cuid())                                                 |
| `projectId` | `String`             |                                                                      |
| `productId` | `String`             |                                                                      |
| `quantity`  | `Int`                | @default(1)                                                          |
| `note`      | `String?`            |                                                                      |
| `sortOrder` | `Int`                | @default(0)                                                          |
| `project`   | → `InventoryProject` | @relation(fields: [projectId], references: [id], onDelete: Cascade)  |
| `product`   | → `InventoryProduct` | @relation(fields: [productId], references: [id], onDelete: Restrict) |

- `@@unique([projectId, productId])`
- `@@index([productId])`

### `InventoryCheckout`

> Ausgabe an Produktion, Person oder extern – mit Packliste.

| Feld           | Typ                              | Attribute / Beschreibung                                                                          |
| -------------- | -------------------------------- | ------------------------------------------------------------------------------------------------- |
| `id`           | `String`                         | @id @default(cuid())                                                                              |
| `title`        | `String`                         |                                                                                                   |
| `projectId`    | `String?`                        | Ausgabe für ein Projekt – die Packliste prüft gegen dessen Bedarf.                                |
| `showId`       | `String?`                        |                                                                                                   |
| `borrowerId`   | `String?`                        |                                                                                                   |
| `borrowerName` | `String?`                        |                                                                                                   |
| `status`       | `InventoryCheckoutStatus` (enum) | @default(open)                                                                                    |
| `dueAt`        | `DateTime?`                      |                                                                                                   |
| `note`         | `String?`                        |                                                                                                   |
| `createdAt`    | `DateTime`                       | @default(now())                                                                                   |
| `closedAt`     | `DateTime?`                      |                                                                                                   |
| `project`      | → `InventoryProject?`            | @relation(fields: [projectId], references: [id], onDelete: SetNull)                               |
| `show`         | → `Show?`                        | @relation(fields: [showId], references: [id], onDelete: SetNull)                                  |
| `borrower`     | → `User?`                        | @relation("InventoryCheckoutBorrower", fields: [borrowerId], references: [id], onDelete: SetNull) |
| `lines`        | → `InventoryCheckoutLine[]`      |                                                                                                   |

- `@@index([projectId])`
- `@@index([status])`

### `InventoryCheckoutLine`

| Feld               | Typ                   | Attribute / Beschreibung                                             |
| ------------------ | --------------------- | -------------------------------------------------------------------- |
| `id`               | `String`              | @id @default(cuid())                                                 |
| `checkoutId`       | `String`              |                                                                      |
| `assetId`          | `String`              |                                                                      |
| `quantity`         | `Int`                 | @default(1)                                                          |
| `returnedQuantity` | `Int`                 | @default(0)                                                          |
| `checkedOutAt`     | `DateTime`            | @default(now())                                                      |
| `returnedAt`       | `DateTime?`           |                                                                      |
| `checkout`         | → `InventoryCheckout` | @relation(fields: [checkoutId], references: [id], onDelete: Cascade) |
| `asset`            | → `InventoryAsset`    | @relation(fields: [assetId], references: [id], onDelete: Cascade)    |

- `@@unique([checkoutId, assetId])`

### `InventoryStocktake`

> Inventur – mehrere Personen scannen parallel, Abgleich am Ende.

| Feld         | Typ                               | Attribute / Beschreibung                                             |
| ------------ | --------------------------------- | -------------------------------------------------------------------- |
| `id`         | `String`                          | @id @default(cuid())                                                 |
| `title`      | `String`                          |                                                                      |
| `status`     | `InventoryStocktakeStatus` (enum) | @default(open)                                                       |
| `areaId`     | `String?`                         |                                                                      |
| `locationId` | `String?`                         |                                                                      |
| `note`       | `String?`                         |                                                                      |
| `createdAt`  | `DateTime`                        | @default(now())                                                      |
| `closedAt`   | `DateTime?`                       |                                                                      |
| `area`       | → `InventoryArea?`                | @relation(fields: [areaId], references: [id], onDelete: SetNull)     |
| `location`   | → `InventoryLocation?`            | @relation(fields: [locationId], references: [id], onDelete: SetNull) |
| `scans`      | → `InventoryStocktakeScan[]`      |                                                                      |

### `InventoryStocktakeScan`

| Feld           | Typ                    | Attribute / Beschreibung                                                                        |
| -------------- | ---------------------- | ----------------------------------------------------------------------------------------------- |
| `id`           | `String`               | @id @default(cuid())                                                                            |
| `stocktakeId`  | `String`               |                                                                                                 |
| `clientScanId` | `String`               | @unique Vom Gerät erzeugt – offline gepufferte Scans werden so nicht doppelt gezählt.           |
| `code`         | `String`               |                                                                                                 |
| `assetId`      | `String?`              |                                                                                                 |
| `quantity`     | `Int?`                 |                                                                                                 |
| `locationId`   | `String?`              |                                                                                                 |
| `containerId`  | `String?`              |                                                                                                 |
| `userId`       | `String?`              |                                                                                                 |
| `scannedAt`    | `DateTime`             |                                                                                                 |
| `createdAt`    | `DateTime`             | @default(now())                                                                                 |
| `stocktake`    | → `InventoryStocktake` | @relation(fields: [stocktakeId], references: [id], onDelete: Cascade)                           |
| `asset`        | → `InventoryAsset?`    | @relation("InventoryScanAsset", fields: [assetId], references: [id], onDelete: SetNull)         |
| `container`    | → `InventoryAsset?`    | @relation("InventoryScanContainer", fields: [containerId], references: [id], onDelete: SetNull) |
| `location`     | → `InventoryLocation?` | @relation(fields: [locationId], references: [id], onDelete: SetNull)                            |
| `user`         | → `User?`              | @relation(fields: [userId], references: [id], onDelete: SetNull)                                |

- `@@index([stocktakeId, scannedAt])`

### `UserNoticeDismissal`

> Vom Mitglied ausgeblendete Hinweise (z. B. `whatsapp:<showId>`), geräteübergreifend.

| Feld          | Typ        | Attribute / Beschreibung                                         |
| ------------- | ---------- | ---------------------------------------------------------------- |
| `userId`      | `String`   |                                                                  |
| `key`         | `String`   |                                                                  |
| `dismissedAt` | `DateTime` | @default(now())                                                  |
| `user`        | → `User`   | @relation(fields: [userId], references: [id], onDelete: Cascade) |

- `@@id([userId, key])`

### `DataPortalAuditLog`

> Protokoll der Datenportal-Abfragen und -Exporte (nur Metadaten, keine Ergebniswerte). Wird nach DATA_PORTAL_AUDIT_RETENTION_MONTHS automatisch gelöscht.

| Feld        | Typ        | Attribute / Beschreibung                                         |
| ----------- | ---------- | ---------------------------------------------------------------- |
| `id`        | `String`   | @id @default(cuid())                                             |
| `userId`    | `String`   |                                                                  |
| `showId`    | `String?`  |                                                                  |
| `action`    | `String`   |                                                                  |
| `source`    | `String`   |                                                                  |
| `fields`    | `String[]` | @default([])                                                     |
| `rowCount`  | `Int`      |                                                                  |
| `createdAt` | `DateTime` | @default(now())                                                  |
| `user`      | → `User`   | @relation(fields: [userId], references: [id], onDelete: Cascade) |

- `@@index([createdAt])`
- `@@index([userId, createdAt])`

## Analytics

### `AnalyticsSettings`

| Feld                   | Typ        | Attribute / Beschreibung |
| ---------------------- | ---------- | ------------------------ |
| `id`                   | `String`   | @id @default("default")  |
| `httpWindowMinutes`    | `Int`      | @default(1440)           |
| `httpBucketMinutes`    | `Int`      | @default(60)             |
| `sessionWindowDays`    | `Int`      | @default(30)             |
| `sessionRetentionDays` | `Int`      | @default(180)            |
| `realtimeWindowHours`  | `Int`      | @default(24)             |
| `pageWindowDays`       | `Int`      | @default(14)             |
| `pageRetentionDays`    | `Int`      | @default(60)             |
| `createdAt`            | `DateTime` | @default(now())          |
| `updatedAt`            | `DateTime` | @updatedAt               |

- `@@map("analytics_settings")`

### `AnalyticsHttpRequest`

| Feld           | Typ                           | Attribute / Beschreibung |
| -------------- | ----------------------------- | ------------------------ |
| `id`           | `String`                      | @id @default(cuid())     |
| `timestamp`    | `DateTime`                    | @default(now())          |
| `method`       | `String`                      | @default("GET")          |
| `route`        | `String`                      |                          |
| `area`         | `AnalyticsRequestArea` (enum) |                          |
| `statusCode`   | `Int`                         |                          |
| `durationMs`   | `Int`                         |                          |
| `payloadBytes` | `Int`                         | @default(0)              |
| `createdAt`    | `DateTime`                    | @default(now())          |

- `@@index([timestamp])`
- `@@index([area, timestamp])`
- `@@index([route])`

### `AnalyticsUptimeHeartbeat`

| Feld         | Typ        | Attribute / Beschreibung |
| ------------ | ---------- | ------------------------ |
| `id`         | `String`   | @id @default(cuid())     |
| `service`    | `String`   | @default("app-server")   |
| `isHealthy`  | `Boolean`  | @default(true)           |
| `latencyMs`  | `Int?`     |                          |
| `observedAt` | `DateTime` | @default(now())          |
| `createdAt`  | `DateTime` | @default(now())          |

- `@@index([service, observedAt])`
- `@@index([observedAt])`

### `AnalyticsHttpSummary`

| Feld                      | Typ        | Attribute / Beschreibung |
| ------------------------- | ---------- | ------------------------ |
| `id`                      | `String`   | @id @default(cuid())     |
| `windowStart`             | `DateTime` |                          |
| `windowEnd`               | `DateTime` |                          |
| `totalRequests`           | `Int`      | @default(0)              |
| `successfulRequests`      | `Int`      | @default(0)              |
| `clientErrorRequests`     | `Int`      | @default(0)              |
| `serverErrorRequests`     | `Int`      | @default(0)              |
| `averageDurationMs`       | `Float`    | @default(0)              |
| `p95DurationMs`           | `Int?`     |                          |
| `averagePayloadBytes`     | `Float`    | @default(0)              |
| `uptimePercentage`        | `Float?`   |                          |
| `frontendRequests`        | `Int`      | @default(0)              |
| `frontendAvgResponseMs`   | `Float`    | @default(0)              |
| `frontendAvgPayloadBytes` | `Float`    | @default(0)              |
| `cacheHitRate`            | `Float`    | @default(0)              |
| `frontendCacheHitRate`    | `Float`    | @default(0)              |
| `membersRequests`         | `Int`      | @default(0)              |
| `membersAvgResponseMs`    | `Float`    | @default(0)              |
| `guestRequests`           | `Int`      | @default(0)              |
| `guestAvgResponseMs`      | `Float`    | @default(0)              |
| `apiRequests`             | `Int`      | @default(0)              |
| `apiAvgResponseMs`        | `Float`    | @default(0)              |
| `apiErrorRate`            | `Float`    | @default(0)              |
| `apiBackgroundJobs`       | `Int`      | @default(0)              |
| `botRequests`             | `Int`      | @default(0)              |
| `botAvgResponseMs`        | `Float`    | @default(0)              |
| `botBlockedRequests`      | `Int`      | @default(0)              |
| `generatedAt`             | `DateTime` | @default(now())          |

- `@@index([windowEnd])`
- `@@map("analytics_http_summary")`

### `AnalyticsHttpPeakHour`

| Feld          | Typ        | Attribute / Beschreibung |
| ------------- | ---------- | ------------------------ |
| `id`          | `String`   | @id @default(cuid())     |
| `bucketStart` | `DateTime` |                          |
| `bucketEnd`   | `DateTime` |                          |
| `requests`    | `Int`      | @default(0)              |
| `share`       | `Float`    | @default(0)              |
| `generatedAt` | `DateTime` | @default(now())          |

- `@@index([bucketStart])`
- `@@map("analytics_http_peak_hours")`

### `AnalyticsPageView`

| Feld                 | Typ                   | Attribute / Beschreibung                                                     |
| -------------------- | --------------------- | ---------------------------------------------------------------------------- |
| `id`                 | `String`              | @id @default(cuid())                                                         |
| `sessionId`          | `String?`             | @unique                                                                      |
| `path`               | `String`              |                                                                              |
| `scope`              | `String?`             |                                                                              |
| `userAgent`          | `String?`             |                                                                              |
| `deviceHint`         | `String?`             |                                                                              |
| `lcpMs`              | `Float?`              |                                                                              |
| `loadTimeMs`         | `Float?`              |                                                                              |
| `timeOnPageMs`       | `Int?`                |                                                                              |
| `weight`             | `Int`                 | @default(1)                                                                  |
| `createdAt`          | `DateTime`            | @default(now())                                                              |
| `analyticsSessionId` | `String?`             |                                                                              |
| `analyticsSession`   | → `AnalyticsSession?` | @relation(fields: [analyticsSessionId], references: [id], onDelete: SetNull) |

- `@@index([path])`
- `@@index([scope])`
- `@@index([deviceHint])`
- `@@index([createdAt])`
- `@@index([analyticsSessionId])`

### `AnalyticsPerformanceSample`

> Echte Ladezeiten aus dem Browser (Erstaufruf und Seitenwechsel), eine Zeile pro Messung.

| Feld                 | Typ        | Attribute / Beschreibung                                                             |
| -------------------- | ---------- | ------------------------------------------------------------------------------------ |
| `id`                 | `String`   | @id @default(cuid())                                                                 |
| `createdAt`          | `DateTime` | @default(now())                                                                      |
| `route`              | `String`   | Route mit Platzhaltern statt IDs, z. B. /mitglieder/mitgliederverwaltung/[id]        |
| `kind`               | `String`   | "load" = Erstaufruf/Reload, "navigation" = Seitenwechsel innerhalb der App           |
| `durationMs`         | `Int`      | Zeit bis die Seite inhaltlich fertig angezeigt wird                                  |
| `feedbackMs`         | `Int?`     | Seitenwechsel: Zeit bis zur ersten sichtbaren Reaktion (Ladeskelett/URL-Wechsel)     |
| `serverMs`           | `Int?`     | Seitenwechsel: Dauer der Server-Anfrage (RSC) inkl. Netz, Rest ist Browser-Rendering |
| `requestCount`       | `Int?`     | Seitenwechsel: Anzahl der Server-Anfragen (inkl. Vorab-Laden) während des Wechsels   |
| `ttfbMs`             | `Int?`     |                                                                                      |
| `fcpMs`              | `Int?`     |                                                                                      |
| `lcpMs`              | `Int?`     |                                                                                      |
| `inpMs`              | `Int?`     |                                                                                      |
| `cls`                | `Float?`   |                                                                                      |
| `deviceType`         | `String`   |                                                                                      |
| `browser`            | `String`   |                                                                                      |
| `browserVersion`     | `String?`  |                                                                                      |
| `os`                 | `String`   |                                                                                      |
| `userAgent`          | `String?`  |                                                                                      |
| `effectiveType`      | `String?`  |                                                                                      |
| `standalone`         | `Boolean`  | @default(false)                                                                      |
| `analyticsSessionId` | `String?`  |                                                                                      |

- `@@index([createdAt])`
- `@@index([route, kind])`
- `@@map("analytics_performance_samples")`

### `AnalyticsErrorEvent`

> Fehler aus Server-Rendering (onRequestError) und Browser (JS-Fehler), eine Zeile pro Vorkommen.

| Feld        | Typ        | Attribute / Beschreibung                                        |
| ----------- | ---------- | --------------------------------------------------------------- |
| `id`        | `String`   | @id @default(cuid())                                            |
| `createdAt` | `DateTime` | @default(now())                                                 |
| `source`    | `String`   | "server" oder "client"                                          |
| `route`     | `String`   |                                                                 |
| `message`   | `String`   |                                                                 |
| `detail`    | `String?`  | Kurzer Stack-Ausschnitt bzw. Next.js-Digest zur Wiedererkennung |
| `browser`   | `String?`  |                                                                 |
| `os`        | `String?`  |                                                                 |
| `userId`    | `String?`  |                                                                 |

- `@@index([createdAt])`
- `@@index([route])`
- `@@map("analytics_error_events")`

### `AnalyticsDeviceSnapshot`

| Feld                      | Typ        | Attribute / Beschreibung |
| ------------------------- | ---------- | ------------------------ |
| `id`                      | `String`   | @id @default(cuid())     |
| `sessionId`               | `String?`  | @unique                  |
| `deviceHint`              | `String?`  |                          |
| `userAgent`               | `String?`  |                          |
| `platform`                | `String?`  |                          |
| `hardwareConcurrency`     | `Int?`     |                          |
| `deviceMemoryGb`          | `Float?`   |                          |
| `touchSupport`            | `Int?`     |                          |
| `reducedMotion`           | `Boolean?` |                          |
| `prefersDarkMode`         | `Boolean?` |                          |
| `colorScheme`             | `String?`  |                          |
| `connectionType`          | `String?`  |                          |
| `connectionEffectiveType` | `String?`  |                          |
| `connectionRttMs`         | `Float?`   |                          |
| `connectionDownlinkMbps`  | `Float?`   |                          |
| `viewportWidth`           | `Int?`     |                          |
| `viewportHeight`          | `Int?`     |                          |
| `pixelRatio`              | `Float?`   |                          |
| `language`                | `String?`  |                          |
| `timezone`                | `String?`  |                          |
| `createdAt`               | `DateTime` | @default(now())          |

- `@@index([deviceHint])`
- `@@index([createdAt])`

### `AnalyticsPageMetric`

| Feld                   | Typ        | Attribute / Beschreibung |
| ---------------------- | ---------- | ------------------------ |
| `id`                   | `String`   | @id @default(cuid())     |
| `path`                 | `String`   |                          |
| `scope`                | `String?`  |                          |
| `avgLoadMs`            | `Float`    | @map("avg_load")         |
| `lcpMs`                | `Float?`   | @map("lcp")              |
| `avgTimeOnPageSeconds` | `Float?`   | @map("avg_time_on_page") |
| `weight`               | `Int`      | @default(0)              |
| `generatedAt`          | `DateTime` | @default(now())          |

- `@@index([path])`
- `@@index([scope])`
- `@@map("analytics_page_metrics")`

### `AnalyticsDeviceMetric`

| Feld          | Typ        | Attribute / Beschreibung |
| ------------- | ---------- | ------------------------ |
| `id`          | `String`   | @id @default(cuid())     |
| `device`      | `String`   |                          |
| `sessions`    | `Int`      |                          |
| `avgLoadMs`   | `Float`    | @map("avg_load")         |
| `share`       | `Float`    |                          |
| `generatedAt` | `DateTime` | @default(now())          |

- `@@index([device])`
- `@@map("analytics_device_metrics")`

### `AnalyticsSession`

| Feld                 | Typ                               | Attribute / Beschreibung |
| -------------------- | --------------------------------- | ------------------------ |
| `id`                 | `String`                          | @id                      |
| `userId`             | `String?`                         |                          |
| `membershipRole`     | `String?`                         |                          |
| `isMember`           | `Boolean`                         | @default(false)          |
| `startedAt`          | `DateTime`                        | @default(now())          |
| `lastSeenAt`         | `DateTime`                        | @default(now())          |
| `endedAt`            | `DateTime?`                       |                          |
| `durationSeconds`    | `Int?`                            |                          |
| `pagePaths`          | `String[]`                        | @default([])             |
| `createdAt`          | `DateTime`                        | @default(now())          |
| `updatedAt`          | `DateTime`                        | @updatedAt               |
| `pageViews`          | → `AnalyticsPageView[]`           |                          |
| `trafficAttribution` | → `AnalyticsTrafficAttribution[]` |                          |

- `@@index([userId])`
- `@@index([lastSeenAt])`

### `AnalyticsTrafficAttribution`

| Feld                 | Typ                   | Attribute / Beschreibung                                                     |
| -------------------- | --------------------- | ---------------------------------------------------------------------------- |
| `id`                 | `String`              | @id @default(cuid())                                                         |
| `sessionId`          | `String`              | @unique                                                                      |
| `analyticsSessionId` | `String?`             |                                                                              |
| `path`               | `String`              |                                                                              |
| `referrer`           | `String?`             |                                                                              |
| `referrerDomain`     | `String?`             |                                                                              |
| `utmSource`          | `String?`             |                                                                              |
| `utmMedium`          | `String?`             |                                                                              |
| `utmCampaign`        | `String?`             |                                                                              |
| `utmTerm`            | `String?`             |                                                                              |
| `utmContent`         | `String?`             |                                                                              |
| `createdAt`          | `DateTime`            | @default(now())                                                              |
| `updatedAt`          | `DateTime`            | @updatedAt                                                                   |
| `analyticsSession`   | → `AnalyticsSession?` | @relation(fields: [analyticsSessionId], references: [id], onDelete: SetNull) |

- `@@index([analyticsSessionId])`
- `@@index([path])`
- `@@index([referrerDomain])`
- `@@index([utmSource])`
- `@@index([utmMedium])`

### `AnalyticsRealtimeEvent`

| Feld         | Typ        | Attribute / Beschreibung |
| ------------ | ---------- | ------------------------ |
| `id`         | `String`   | @id @default(cuid())     |
| `eventType`  | `String`   |                          |
| `occurredAt` | `DateTime` | @default(now())          |
| `createdAt`  | `DateTime` | @default(now())          |

- `@@index([occurredAt])`
- `@@index([eventType, occurredAt])`

### `AnalyticsSessionInsight`

| Feld                        | Typ        | Attribute / Beschreibung |
| --------------------------- | ---------- | ------------------------ |
| `id`                        | `String`   | @id @default(cuid())     |
| `segment`                   | `String`   |                          |
| `avgSessionDurationSeconds` | `Float`    |                          |
| `pagesPerSession`           | `Float`    |                          |
| `retentionRate`             | `Float`    |                          |
| `share`                     | `Float`    |                          |
| `conversionRate`            | `Float`    |                          |
| `generatedAt`               | `DateTime` | @default(now())          |

- `@@index([segment])`
- `@@map("analytics_session_insights")`

### `AnalyticsTrafficSource`

| Feld                        | Typ        | Attribute / Beschreibung |
| --------------------------- | ---------- | ------------------------ |
| `id`                        | `String`   | @id @default(cuid())     |
| `channel`                   | `String`   |                          |
| `sessions`                  | `Int`      |                          |
| `avgSessionDurationSeconds` | `Float`    |                          |
| `conversionRate`            | `Float`    |                          |
| `changePercent`             | `Float`    |                          |
| `generatedAt`               | `DateTime` | @default(now())          |

- `@@index([channel])`
- `@@map("analytics_traffic_sources")`

### `AnalyticsRealtimeSummary`

| Feld          | Typ        | Attribute / Beschreibung |
| ------------- | ---------- | ------------------------ |
| `id`          | `String`   | @id @default(cuid())     |
| `windowStart` | `DateTime` |                          |
| `windowEnd`   | `DateTime` |                          |
| `totalEvents` | `Int`      |                          |
| `eventCounts` | `Json?`    |                          |
| `generatedAt` | `DateTime` | @default(now())          |

- `@@index([windowEnd])`
- `@@map("analytics_realtime_summary")`

### `AnalyticsSessionSummary`

| Feld                               | Typ        | Attribute / Beschreibung |
| ---------------------------------- | ---------- | ------------------------ |
| `id`                               | `String`   | @id @default(cuid())     |
| `windowStart`                      | `DateTime` |                          |
| `windowEnd`                        | `DateTime` |                          |
| `peakConcurrentUsers`              | `Int`      | @default(0)              |
| `membersRealtimeEvents`            | `Int`      | @default(0)              |
| `membersAvgSessionDurationSeconds` | `Float`    | @default(0)              |
| `guestAvgSessionDurationSeconds`   | `Float`    | @default(0)              |
| `generatedAt`                      | `DateTime` | @default(now())          |

- `@@index([windowEnd])`
- `@@map("analytics_session_summary")`

### `AnalyticsServerLog`

| Feld                | Typ                                 | Attribute / Beschreibung |
| ------------------- | ----------------------------------- | ------------------------ |
| `id`                | `String`                            | @id @default(cuid())     |
| `createdAt`         | `DateTime`                          | @default(now())          |
| `updatedAt`         | `DateTime`                          | @updatedAt               |
| `severity`          | `AnalyticsServerLogSeverity` (enum) |                          |
| `service`           | `String`                            |                          |
| `message`           | `String`                            |                          |
| `description`       | `String?`                           |                          |
| `metadata`          | `Json?`                             |                          |
| `tags`              | `String[]`                          | @default([])             |
| `status`            | `AnalyticsServerLogStatus` (enum)   | @default(open)           |
| `occurrences`       | `Int`                               | @default(1)              |
| `affectedUsers`     | `Int?`                              |                          |
| `recommendedAction` | `String?`                           |                          |
| `firstSeenAt`       | `DateTime`                          | @default(now())          |
| `lastSeenAt`        | `DateTime`                          | @default(now())          |
| `fingerprint`       | `String`                            | @unique                  |

- `@@index([severity, lastSeenAt])`
- `@@index([status, lastSeenAt])`
- `@@map("analytics_server_logs")`

## Enums

| Enum                          | Werte                                                                                                                                                                                                                                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Role`                        | `member`, `cast`, `tech`, `board`, `finance`, `owner`, `admin`                                                                                                                                                                                                                                                |
| `ProductionStatus`            | `planning`, `active`, `finished`, `archived`                                                                                                                                                                                                                                                                  |
| `ProductionMembershipStatus`  | `invited`, `onboarding`, `active`, `left`                                                                                                                                                                                                                                                                     |
| `PayoutMethod`                | `BANK_TRANSFER`, `PAYPAL`, `OTHER`                                                                                                                                                                                                                                                                            |
| `SyncScope`                   | `tickets`                                                                                                                                                                                                                                                                                                     |
| `TicketStatus`                | `unused`, `checked_in`, `invalid`                                                                                                                                                                                                                                                                             |
| `DepartmentPermissionMode`    | `grant`, `revoke`                                                                                                                                                                                                                                                                                             |
| `DepartmentMembershipRole`    | `lead`, `member`, `deputy`, `guest`                                                                                                                                                                                                                                                                           |
| `DepartmentMembershipStatus`  | `requested`, `active`, `left`                                                                                                                                                                                                                                                                                 |
| `DepartmentAssignmentSource`  | `wish` (aus dem Onboarding-Wunsch übernommen), `self` (von der Person selbst angefragt), `assigned` (von Regie/Leitung zugewiesen)                                                                                                                                                                            |
| `CharacterCastingType`        | `primary`, `alternate`, `cover`, `cameo`                                                                                                                                                                                                                                                                      |
| `BreakdownStatus`             | `planned`, `in_progress`, `blocked`, `ready`, `done`                                                                                                                                                                                                                                                          |
| `AvatarSource`                | `GRAVATAR`, `UPLOAD`, `INITIALS`                                                                                                                                                                                                                                                                              |
| `AttendanceStatus`            | `yes`, `no`, `emergency`, `maybe`                                                                                                                                                                                                                                                                             |
| `FileLibraryAccessType`       | `VIEW`, `DOWNLOAD`, `UPLOAD`                                                                                                                                                                                                                                                                                  |
| `FileLibraryAccessTargetType` | `SYSTEM_ROLE`, `APP_ROLE`                                                                                                                                                                                                                                                                                     |
| `AvailabilityStatus`          | `blocked`, `available`                                                                                                                                                                                                                                                                                        |
| `OnboardingFocus`             | `acting`, `tech`, `both`                                                                                                                                                                                                                                                                                      |
| `RolePreferenceDomain`        | `acting`, `crew`                                                                                                                                                                                                                                                                                              |
| `AvailabilityKind`            | `FULL_AVAILABLE`, `FULL_UNAVAILABLE`, `PARTIAL`                                                                                                                                                                                                                                                               |
| `BlockedDayKind`              | `BLOCKED`, `LIMITED`, `PREFERRED`, `EMERGENCY`                                                                                                                                                                                                                                                                |
| `MeasurementUnit`             | `M` (Meter), `CM` (Zentimeter), `MM` (Millimeter), `EU` (EU-Größe)                                                                                                                                                                                                                                            |
| `MeasurementType`             | `HEIGHT` (Körperlänge), `CHEST` (Brustumfang), `WAIST` (Taillenumfang), `HIPS` (Gesäßumfang), `INSEAM` (Innenbeinlänge), `OUTSEAM` (Außenbeinlänge), `CHEST_DEPTH` (Brusttiefe), `WAIST_LENGTH` (Taillenlänge), `SHOULDER` (Rückenbreite), `SLEEVE` (Armlänge), `SHOE_SIZE` (Schuhgröße), `HEAD` (Kopfumfang) |
| `AllergyLevel`                | `MILD` (Leicht (Unbehagen)), `MODERATE` (Mittel (Allergische Reaktion)), `SEVERE` (Schwer (Notfall möglich)), `LETHAL` (Lebensbedrohlich)                                                                                                                                                                     |
| `RestrictionKind`             | `ALLERGY` (Allergie), `INTOLERANCE` (Unverträglichkeit / Intoleranz), `OTHER` (Sonstiges)                                                                                                                                                                                                                     |
| `TaskStatus`                  | `todo`, `doing`, `done`                                                                                                                                                                                                                                                                                       |
| `FinanceType`                 | `income`, `expense`                                                                                                                                                                                                                                                                                           |
| `FinanceEntryKind`            | `general`, `invoice`, `donation`                                                                                                                                                                                                                                                                              |
| `FinanceEntryStatus`          | `draft`, `pending`, `approved`, `paid`, `cancelled`                                                                                                                                                                                                                                                           |
| `VisibilityScope`             | `board`, `finance`                                                                                                                                                                                                                                                                                            |
| `Audience`                    | `all`, `group`, `role`                                                                                                                                                                                                                                                                                        |
| `IssueCategory`               | `general`, `website_bug`, `improvement`, `support`, `other`                                                                                                                                                                                                                                                   |
| `IssueStatus`                 | `open`, `in_progress`, `resolved`, `closed`                                                                                                                                                                                                                                                                   |
| `IssuePriority`               | `low`, `medium`, `high`, `urgent`                                                                                                                                                                                                                                                                             |
| `IssueVisibility`             | `public`, `private`                                                                                                                                                                                                                                                                                           |
| `MilestoneKind`               | `milestone`, `deadline`, `handover`, `review`                                                                                                                                                                                                                                                                 |
| `MilestoneAnchor`             | `premiere`, `finalRehearsalStart`, `milestone`, `fixed`                                                                                                                                                                                                                                                       |
| `TaskPriority`                | `low`, `normal`, `high`                                                                                                                                                                                                                                                                                       |
| `FoodTaxonKind`               | `INGREDIENT` (Zutat/Lebensmittel (Baum aus OFF ingredients)), `ALLERGEN` (Allergen (OFF allergens + LMIV)), `SENSITIVITY` (Auslöser ohne eigenes Lebensmittel, z. B. Histamin, Alpha-Gal (eigene Codes))                                                                                                      |
| `FoodTaxonSource`             | `OFF`, `CUSTOM`                                                                                                                                                                                                                                                                                               |
| `FoodTaxonAliasSource`        | `AUTO` (aus Namen/Synonymen erkannt), `CONFIRMED` (von Hand bestätigt), `MIGRATION` (aus der Bestandsdaten-Migration)                                                                                                                                                                                         |
| `FoodItemSource`              | `BLS`, `OFF`, `CUSTOM`                                                                                                                                                                                                                                                                                        |
| `FoodMatchStatus`             | `MATCHED` (Taxa automatisch sicher zugeordnet), `PARTIAL` (teilweise zugeordnet, Allergene evtl. unvollständig), `UNCLEAR` (keine Zuordnung – gilt als „manuell prüfen“), `MANUAL` (von Hand gesetzt)                                                                                                         |
| `CalendarEventKind`           | `REHEARSAL`, `PERFORMANCE`, `MEETING`, `WORK_DAY`, `SOCIAL`, `OTHER`                                                                                                                                                                                                                                          |
| `FeedScope`                   | `MINE`, `PRODUCTIONS`                                                                                                                                                                                                                                                                                         |
| `EventStatus`                 | `DRAFT`, `TENTATIVE`, `SCHEDULED`, `CANCELLED`                                                                                                                                                                                                                                                                |
| `ParticipationLevel`          | `REQUIRED`, `OPTIONAL`                                                                                                                                                                                                                                                                                        |
| `AudienceRuleType`            | `PRODUCTION_ALL`, `ALL_CAST`, `ALL_CREW`, `DEPARTMENT`, `CHARACTER`, `SCENE`, `USER`                                                                                                                                                                                                                          |
| `EventScheduleMode`           | `TOGETHER`, `STAGGERED`                                                                                                                                                                                                                                                                                       |
| `AttendanceMark`              | `PRESENT`, `LATE`, `LEFT_EARLY`, `ABSENT`, `EXCUSED`                                                                                                                                                                                                                                                          |
| `EventNoteType`               | `NOTE`, `DECISION`, `TASK`                                                                                                                                                                                                                                                                                    |
| `SceneRehearsalOutcome`       | `DONE`, `PARTIAL`, `SKIPPED`                                                                                                                                                                                                                                                                                  |
| `EventBlockType`              | `SCENE`, `DEPARTMENT`, `CUSTOM`                                                                                                                                                                                                                                                                               |
| `ParticipantOverride`         | `INCLUDED`, `EXCLUDED`                                                                                                                                                                                                                                                                                        |
| `InventoryAssetKind`          | `unique`, `bulk`, `container`, `set`                                                                                                                                                                                                                                                                          |
| `InventoryAssetStatus`        | `available`, `checked_out`, `repair`, `locked`, `missing`, `retired`                                                                                                                                                                                                                                          |
| `InventoryCondition`          | `new`, `good`, `used`, `worn`, `damaged`                                                                                                                                                                                                                                                                      |
| `InventoryDefectSeverity`     | `cosmetic`, `limited`, `locked`                                                                                                                                                                                                                                                                               |
| `InventoryDefectStatus`       | `open`, `repair`, `done`                                                                                                                                                                                                                                                                                      |
| `InventoryInspectionResult`   | `passed`, `failed`                                                                                                                                                                                                                                                                                            |
| `InventoryCheckoutStatus`     | `open`, `closed`                                                                                                                                                                                                                                                                                              |
| `InventoryStocktakeStatus`    | `open`, `closed`                                                                                                                                                                                                                                                                                              |
| `InventoryFieldType`          | `text`, `number`, `select`, `boolean`, `dimensions`, `measure`, `multiselect`, `date`                                                                                                                                                                                                                         |
| `InventoryProjectStatus`      | `request`, `confirmed`, `done`, `cancelled`                                                                                                                                                                                                                                                                   |
| `InventoryProjectPhaseKind`   | `setup`, `event`, `teardown`, `other`                                                                                                                                                                                                                                                                         |
| `PhotoConsentStatus`          | `pending`, `approved`, `rejected`, `noPhotos`                                                                                                                                                                                                                                                                 |
| `PhotoConsentLevel`           | `all`, `promoOnRequest`, `internal`, `none`                                                                                                                                                                                                                                                                   |
| `PhotoConsentPurposeAudience` | `adult`, `minor`, `both`                                                                                                                                                                                                                                                                                      |
| `AnalyticsRequestArea`        | `public`, `members`, `api`, `unknown`                                                                                                                                                                                                                                                                         |
| `AnalyticsServerLogSeverity`  | `info`, `warning`, `error`                                                                                                                                                                                                                                                                                    |
| `AnalyticsServerLogStatus`    | `open`, `monitoring`, `resolved`                                                                                                                                                                                                                                                                              |
