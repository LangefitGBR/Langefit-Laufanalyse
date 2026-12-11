# Laufschule Langefit – Lauf- und Ganganalyse

Web-App für die Lauf- und Ganganalyse im Team: Videos von der Seite (rechts/links), von vorne und von hinten direkt mit dem Tablet aufnehmen, Körperpunkte im Browser erkennen, Kennwerte auswerten und pro Kund:in mit Video und Verlauf speichern.

- **Erkennung** läuft komplett im Browser (MediaPipe Pose). Videos werden nicht zur Auswertung an Dritte geschickt.
- **Speicherung** in Supabase (Datenbank, Logins, privater Dateispeicher), Region in der EU (Irland).
- **Website** über GitHub Pages; im Repository liegt nur Code, keine Kundendaten.

## Einrichtung (einmalig)

### 1. Supabase
1. Projekt anlegen, Region in der EU (z. B. Frankfurt oder Irland).
2. **SQL Editor** → Inhalt von `supabase/schema.sql` einfügen, in der letzten Anweisung die eigene E-Mail-Adresse eintragen, **Run**.
3. **Authentication → Sign In / Providers**: „Allow new users to sign up“ ausschalten.
4. **Authentication → URL Configuration**: als **Site URL** die Adresse der Website eintragen (z. B. `https://deinname.github.io/langefit-analyse/`) und dieselbe Adresse unter **Redirect URLs** hinzufügen. Sonst führen Einladungs- und Passwort-Links ins Leere.
5. **Authentication → Users → Invite user** mit der eigenen E-Mail. Über den Link in der E-Mail das Passwort festlegen.
6. In den Organisationseinstellungen den Auftragsverarbeitungsvertrag (DPA/AVV) abschließen.

### 2. Website
1. In `config.js` die **Project URL** und den **anon/publishable Key** eintragen (Project Settings → API). Niemals den `service_role`/secret Key.
2. GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**, Branch `main`, Ordner `/ (root)`.
3. Nach 1–2 Minuten ist die Seite unter `https://<name>.github.io/<repository>/` erreichbar.

### Neue Kolleg:innen
1. Supabase → **Authentication → Users → Invite user** (E-Mail).
2. Supabase → **SQL Editor**:
   ```sql
   insert into public.team_members (email, name) values ('kollegin@example.com', 'Name');
   ```
3. Die Kollegin legt über den Link in der Einladungs-E-Mail ihr Passwort fest.

Zum Entfernen: Zeile aus `team_members` löschen und den Nutzer unter Authentication → Users löschen.

## Auf dem Tablet
Seite in Safari öffnen → Teilen → **Zum Home-Bildschirm**. Dann startet sie wie eine App.

## Ablauf
1. **Kund:innen** → Person anlegen (Name, Körpergröße).
2. **Neuer Termin: Laufen** (oder Gehen).
3. Ansicht wählen (Seite rechts, Seite links, Vorne, Hinten) → **Video aufnehmen**. Erkennung und Speichern laufen automatisch.
4. Notiz schreiben, Bericht herunterladen. Im Profil erscheint der Termin mit Verlauf.

## Live-Feedback
Im Kundenprofil oder im Termin „Live-Feedback“ antippen. Das Tablet zeigt das Skelett in Echtzeit und misst die Kadenz (Schritte pro Minute), von der Seite, von vorne oder von hinten. Mit „Aktuell + 5 %“ und „Metronom an“ gibt ein Klick den Takt für das Kadenz-Training vor; grün heißt: Schritte passen zum Takt. Im Termin lässt sich das Ergebnis mit „In Notiz übernehmen“ festhalten. Es wird nichts aufgezeichnet oder hochgeladen.
Für Laufen braucht die Erkennung mindestens etwa 10 Bilder pro Sekunde; schafft das Gerät weniger, zeigt die App das an, statt einen falschen Wert anzuzeigen.

## Sturzrisiko-Check (Gehtest)
Im Kundenprofil „Sturzrisiko-Check“ antippen. Screening nach dem STEADI-Programm der US-Gesundheitsbehörde CDC: drei Fragen, Timed Up and Go (ab 12 s erhöhtes Risiko), 30-Sekunden-Aufstehtest (Normwerte nach Alter und Geschlecht ab 60 Jahren), Gleichgewicht in vier Stufen (Tandemstand unter 10 s erhöhtes Risiko) und optional Gehtempo über 4 m (unter 0,8 m/s erhöhtes Risiko). Stoppuhren und Countdowns sind eingebaut; beim Aufstehtest kann die Kamera mitzählen. Ergebnis mit Ampel, passenden Übungen, Verlauf im Profil und Bericht für Kund:innen.
Einmalig nötig: `supabase/update-2026-12.sql` im Supabase SQL Editor ausführen (legt die Tabelle an und schärft die Sicherheit nach).

## Grenzen
- Zweidimensionale Schätzung aus einem Video; keine Diagnose.
- Von der Seite wird nur das Bein zur Kamera ausgewertet.
- Im kostenlosen Supabase-Tarif sind Dateien auf 50 MB begrenzt (in `config.js` anpassbar, wenn der Tarif mehr erlaubt). Größere Videos werden nicht gespeichert, die Messwerte schon.

## Aufbau
| Datei | Inhalt |
|---|---|
| `index.html`, `css/app.css` | Oberfläche |
| `js/core.js` | Analyse-Kern: Schritte, Winkel, Kennwerte, Orientierungswerte |
| `js/analysis.js` | Analyse-Ansicht: Video, Skelett, Kurven, Export |
| `js/app.js` | Anmeldung, Kund:innen, Termine, Speichern |
| `supabase/schema.sql` | Tabellen, Zugriffsregeln, Speicher (Neuinstallation) |
| `supabase/update-2026-12.sql` | Update für bestehende Installationen: Sicherheit, Tabelle für den Sturzrisiko-Check |
| `js/livecam.js`, `js/livemetrics.js`, `js/live.js` | Live-Kamera, Kadenz in Echtzeit, Metronom |
| `js/falltest.js` | Sturzrisiko-Check |
| `fonts/` | Schriften lokal (kein Abruf bei Google) |
| `mp/` | MediaPipe Pose (Apache-2.0-Lizenz, Google) |
| `lib/` | supabase-js (MIT-Lizenz) |
