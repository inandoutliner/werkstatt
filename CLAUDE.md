# Arbeitsweise für Claude

Einstieg ist immer `README.md` in diesem Repo. Sie listet alle Projekte, Repos und Online-Adressen.

## Bei Arbeit an einem Projekt

1. Nur das betroffene Repo klonen (`--depth 1`), nicht alle.
2. Erst README und `KARTE.md` des Repos lesen, dann den Abschnitt per `grep -n` finden und nur diesen Bereich lesen. Nie die ganze `index.html` lesen (bis ca. 700 KB); Datenblöcke aus der Karte nie ausgeben.
3. Änderung machen, Versionsnummer/Titel im Commit nennen (z. B. „Abwickler 3030: …“).
4. Pushen → GitHub Pages aktualisiert die Online-Version.
5. Bei Bedarf das passende Claude-Artefakt mit derselben Datei neu veröffentlichen.
6. Nach größeren Änderungen die Karte neu erzeugen: `python3 werkstatt/werkzeuge/karte.py <repo>` (Rechtschreibfreunde: zusätzlich `mathe/index.html` anhängen).
7. Wenn sich Zweck, Adresse oder Stand ändern: README des Repos und die Tabelle hier anpassen.
8. Nichts von Hand in den Ordner `APPs` legen: Jedes Repo ist dort als Klon (`APPs/<repo>`) eingebunden. Nach dem Push den Mac-Klon selbst nachziehen (der Mac erreicht GitHub aus der Claude-Umgebung nicht direkt, deshalb per Bundle):
   - Cloud: `git -C <repo> bundle create /mnt/user-data/outputs/<repo>.bundle main`
   - `device_commit_files` → `~/Desktop/APPs/Claude-Outputs/<repo>.bundle`
   - Mac (`device_bash`, in `$HOME/mnt/APPs/<repo>`): `git fetch ../Claude-Outputs/<repo>.bundle main:refs/remotes/origin/main && git merge --ff-only origin/main`, danach Bundle löschen.
   - Hat der Mac-Klon eigene, nicht gepushte Änderungen (`git status`), nicht mergen, sondern den Nutzer fragen.
   - Fällt das aus, holt der Nutzer die Änderung mit GitHub Desktop („Pull origin“).

## Gestaltung: Stil-Bibliothek

Projekte haben unterschiedliche Stile, aber nicht jedes Mal einen neuen. Die Stile liegen als Claude-Artefakte der Art **Design System** (privat, in Claude unter Bibliothek → Artefakte; Liste per `list_artifacts` mit `type: "Design System"`):

| Stil | Für | Im Einsatz |
|---|---|---|
| Kartendruck | Box, Fernseher, Familie, Spiele, alles wie aus Papier | Fernbedienung, Box „Schwarz“, Schaukasten |
| Thermobon | alles, was gedruckt wird (Bon, Sticker, Etiketten, Piktogramme) | Begegnungs Beleg |
| Plakat | Feste, Einladungen, Paar- und Familien-Apps | Hochzeitskarten, Zu zweit |
| Werkbank | Werkzeuge mit Reglern, Maßen und Export (Plotter) | In And Out Liner (Abwickler, Modellgenerator folgen) |
| Nacht + Limette | Kataloge, Sammlungen, Marken-Seiten | Mat Filler |
| Atlas-Druck | Lern- und Wissensseiten, Karten, Zeitstrahlen, Neuseeland | noch keins |

- **Neues Projekt oder Redesign:** zuerst den Nutzer einen Stil aus dieser Liste wählen lassen (mit kurzer Empfehlung), dann die `README.md` und `tokens.json` des gewählten Design Systems lesen und daraus bauen.
- **Bestehendes Projekt:** den Stil aus der Tabelle nehmen, nicht neu erfinden.
- **Neuer Stil** nur, wenn keiner passt und der Nutzer zustimmt: dann als neues Design System anlegen und hier eine Zeile ergänzen.
- Ändert sich ein Stil in einer App (Farbe, Schrift), auch das Design System nachziehen.
- Die Werkstatt-Grundregeln (kein KI-Look, eigene Schriften, Lizenzen) stehen in jedem Design System.

## Projektstand (privat)

Was in welchem Projekt gerade läuft, steht nicht hier (dieses Repo ist öffentlich), sondern in `STAND.md` im privaten Repo `inandoutliner/werkstatt-stand`.

- Zu Beginn jedes Chats über ein Projekt oder Vorhaben: `STAND.md` lesen (Repo einbinden, `--depth 1` klonen).
- Am Ende, wenn sich etwas geändert hat: die Zeile des Projekts aktualisieren (Stand, Datum, nächster Schritt) und pushen. So vereinbart (Dez. 2026), dafür nicht extra nachfragen.
- Eine Zeile pro Projekt, ältere Stände nicht sammeln: Der Verlauf steht in Git.
- Auch dort keine Passwörter, Schlüssel oder Bankdaten.

## Wo ist der aktuelle Stand des Codes?

- GitHub ist die Quelle. Zu Beginn wird das Repo gelesen, nicht der APPs-Ordner.
- Am Mac geänderte Stände schickt der Nutzer mit GitHub Desktop („Commit“ + „Push origin“). Wirkt etwas veraltet, nachfragen, ob noch ein Push aussteht.
- Alte Stände vor der Umstellung liegen in `APPs/Archiv`.

## Grundsätze

- Ein Repo pro Projekt; dieses Repo enthält nur Übersicht und Werkzeuge (`werkzeuge/`).
- Web-Repos sind öffentlich, native Apps privat (z. B. `fernbedienung`). In keinem Repo: keine personenbezogenen Daten, Passwörter oder geheimen Schlüssel einchecken. Öffentliche Schlüssel (z. B. Supabase Publishable Key) sind ok, dann aber Zugriffsregeln in der Datenbank prüfen.
- Native Apps (Xcode, Android Studio) werden lokal im Ordner `APPs` auf dem Mac gebaut; das Repo ist die Sicherung. Signierschlüssel (`*.keystore`) bleiben nur lokal.
