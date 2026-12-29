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

## Einzelbild und Hilfslinien
Unter dem Video gehen ◀ und ▶ genau ein Bild zurück oder vor (auch im Vorher-nachher-Vergleich; am Laptop auch mit den Pfeiltasten). „Hilfslinien“ antippen: kurz ins Bild tippen zeichnet eine Senkrechte durch den Punkt, Ziehen zeichnet eine Linie und zeigt ihren Winkel zur Senkrechten. „Linien löschen“ entfernt alle Linien.

## Kundenbericht
Ob die Buttons „Kundenbericht“ und „Vergleichsbericht für Kund:in“ erscheinen, steuert `kundenbericht` in `config.js` (`true` = anzeigen, `false` = ausblenden).

## Live-Feedback
Im Kundenprofil oder im Termin „Live-Feedback“ antippen. Das Tablet zeigt das Skelett in Echtzeit und misst die Kadenz (Schritte pro Minute), von der Seite, von vorne oder von hinten. Mit „Aktuell + 5 %“ und „Metronom an“ gibt ein Klick den Takt für das Kadenz-Training vor; grün heißt: Schritte passen zum Takt. Im Termin lässt sich das Ergebnis mit „In Notiz übernehmen“ festhalten. Es wird nichts aufgezeichnet oder hochgeladen.
Für Laufen braucht die Erkennung mindestens etwa 10 Bilder pro Sekunde; schafft das Gerät weniger, zeigt die App das an, statt einen falschen Wert anzuzeigen.

## Gangsicherheit
Bei Gehanalysen erscheint automatisch der Abschnitt „Gangsicherheit“. Er ordnet Gehtempo (wenn das Laufband-Tempo eingetragen ist), Gleichmäßigkeit der Schritte, Seitenunterschied, seitliches Ausweichen des Oberkörpers, Spur der Füße und Kadenz nach Merkmalen ein, die in Studien mit Stürzen zusammenhängen. Bei mehreren Hinweisen schlägt die App unter „Auffälligkeiten und Übungen“ Kraft- und Gleichgewichtsübungen vor. Schlurfender Gang wird über den Fußweg statt über die Fußhöhe erkannt („Füße abheben“). Im Reiter „Aufnahme“ lässt sich antippen, ob sich die Person festhält oder eine Gehhilfe nutzt; das steht dann in der Notiz und im Ergebnis. Das ist kein standardisierter Sturztest. Die Grenzwerte stehen am Anfang von `js/gaitsafety.js`.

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
| `js/result.js` | Ergebnisseite: Fazit, die wichtigsten Werte, Hinweise zur nächsten Aufnahme |
| `js/reccam.js` | Videoaufnahme direkt über die Kamera (bis 1080p, 60 Bilder/s) |
| `js/app.js` | Anmeldung, Kund:innen, Termine, Speichern |
| `supabase/schema.sql` | Tabellen, Zugriffsregeln, Speicher (Neuinstallation) |
| `supabase/update-2026-12.sql` | Update für bestehende Installationen: Sicherheit |
| `js/gaitsafety.js` | Gangsicherheit: Hinweise aus der Gehanalyse, Grenzwerte im Dateikopf |
| `js/livecam.js`, `js/livemetrics.js`, `js/live.js` | Live-Kamera, Kadenz in Echtzeit, Metronom |
| `fonts/` | Schriften lokal (kein Abruf bei Google) |
| `mp/` | MediaPipe Pose (Apache-2.0-Lizenz, Google) |
| `lib/` | supabase-js (MIT-Lizenz) |
