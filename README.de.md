# Heizkörper-Lüfter-Generator

Erzeugt **3D-druckbare Lüfterhalterungen für Plattenheizkörper** aus wenigen Messwerten – komplett im Browser.
Sie geben die lichte Öffnung Ihres Heizkörpers ein, wählen einen Standard-PC-Lüfter, legen fest, wie die Halterung im Heizkörper hält (Magnete, Klemmung oder beides), stellen Ihren Drucker ein, prüfen die Baugruppe in 3D und laden
geprüfte STL-Dateien, Kalibrierdrucke, eine Stückliste und eine Montageanleitung herunter.

Englische Version: [README.md](README.md) · Live-Seite: <https://ct-open-source.github.io/radiator-fan-generator/>

> **Experimentell.** Die mechanische Konstruktion ist durch **keinen** physischen Test validiert, und es wurde kein Slicer auf die Ausgabe angewendet.
> Drucken Sie zuerst die Kalibrierteile, prüfen Sie die Haltekraft an Ihrem eigenen Heizkörper und beurteilen Sie Material und Temperatur selbst.
> PLA wird in der Nähe einer Wärmequelle nicht empfohlen. Das Werkzeug zertifiziert kein sicherheitsgeprüftes Produkt. Details: [docs/VALIDATION.md](docs/VALIDATION.md) (englisch).

## Was es kann

- **Heizkörpermaße** (Öffnungstiefe, Abdeckungsbreite) mit technischen Zeichnungen erklärt. Die **verfügbare Höhe ist optional**: Sie ist nur ein Hinweis; ist Ihr Aufbau höher, werden Sie gewarnt, dass er wahrscheinlich oben oder unten aus dem Heizkörper herausragt.
- **Lüfterkatalog 40–140 mm und eigene Lüfter** mit Live-Kompatibilität: Jede Größe zeigt, ob sie passt, wie viele passen und _warum nicht_ (mit Zahlen).
- **Lüfterposition**: unter der Platte oder **zwischen den Magneten** (auf der Platte stehend; deutlich niedriger).
- **Lüfterbefestigung**: Senkkopfschrauben, **von der Halterung in den Lüfter** eingedreht (Standard 8 mm gesamt, 5 mm Kopf), Gummistifte oder gedruckte Clips. Schrauben, Gummi und Clips erzeugen tatsächlich unterschiedliche Geometrie.
- **Befestigung am Heizkörper**: seitliche Magnete, Magnete nach oben, beides, **Klemmbefestigung ohne Magnete** (nachgiebige Federarme, optional Aussparung für Gummi-/Silikonpads) oder Magnete plus Federarme. Magnete sitzen in einer zweistufigen Tasche mit separaten **Abdeckscheiben**; die Grenzen der Magnetgröße werden aus der tatsächlichen Geometrie berechnet.
- **Anordnung**: maximale oder eigene Lüfteranzahl, eigener Abstand, materialsparende Abschnitte, leere Positionen als geschlossen / offen / **für spätere Lüfter vorbereitet (mit Blindstopfen)**, automatische Aufteilung in Module passend zu Ihrem Drucker, **Schwalbenschwanz-Verbinder** mit Platz für Wärmeausdehnung, gleiche Module werden nur einmal exportiert.
- **Hindernisse** (Rohre, Halterungen, Lamellen) als Sperrquader: Lüfter werden um sie herum platziert, andere Überschneidungen ausgespart, unmögliche Anordnungen erklärt.
- **Kabelführung**: Binderpunkte oder eine **filamentsparende offene Führung** (kurze Schienen mit Haltelippen) auf einer Seite zwischen den Befestigungspositionen.
- **Extras**: Halter für Temperaturfühler, gerundete Ecken und Fase an der Unterkante.
- **Interaktive 3D-Vorschau** (Web Worker + Three.js): Drehen, Ansichten, Projektion, Ebenen, Explosionsansicht, **Schnittansicht**, Hindernisebene, Modulauswahl.
- **Kalibrierdrucke** aus Ihrer Konfiguration (Magnettasche, Abdeckungsaussparung, Befestigungslöcher, Federprobe, Verbinder, Passstück für den Heizkörper) – nur die zutreffenden.
- Binäres STL; jede Datei wird von einem **unabhängigen Prüfer nachgeprüft** (wasserdicht, Umlaufrichtung, Volumen, ein Körper). ZIP-Paket mit `stl/`, `calibration/`, `configuration.json`, `bill-of-materials.txt`, `assembly-instructions.html` (an Ihre Wahl angepasst), `README.txt`.
- Deutsche und englische Oberfläche, Dezimalpunkt oder -komma, JSON-Import/-Export, Links zum Teilen, lokale Speicherung (löschbar). Kein Server, kein Konto, kein Tracking, kein CDN.

## Nicht umgesetzt (bitte beachten)

Schutzgitter (die Löcher des Lüfters werden von den Schrauben der Halterung genutzt) · abgedeckte Kabelkanäle · Ösen für eine zusätzliche Sicherung · Elektronik-Endmodule · Maßangaben in der Vorschau · diagonale Platzierung auf dem Druckbett · hohle Säulen für Magnete nach oben.
Alles Mechanische – auch die **Klemm-Federarme, Clips, Schwalbenschwanz-Verbinder und die Kabelführung** – ist neu und **nicht validiert**. Siehe [docs/ROADMAP.md](docs/ROADMAP.md), [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) und [docs/VALIDATION.md](docs/VALIDATION.md) (englisch).

## Benutzung

1. Messen Sie den **lichten Innenraum** des Heizkörpers an der **engsten** Stelle (siehe „So wird gemessen“ in der App).
2. Geben Sie Öffnungstiefe und Abdeckungsbreite ein; wählen Sie Lüftergröße und -dicke. Ergänzen Sie die verfügbare Höhe, wenn Sie sie kennen.
3. Wählen Sie Lüfterposition und Befestigungsarten; legen Sie Magnetgrößen (Grenzen werden angezeigt) und das Bauvolumen Ihres Druckers fest.
4. Prüfen Sie Vorschau und Meldungen. Laden Sie das ZIP herunter und folgen Sie `assembly-instructions.html`; **drucken Sie zuerst die Kalibrierteile**.

## Entwicklung

Benötigt Node ≥ 22.12 (siehe `.nvmrc`) und npm.

```
npm ci
npm run dev              # http://localhost:5173/radiator-fan-generator/
npm run typecheck && npm run lint && npm run format:check
npm test                 # Unit-, Property-Based- und Geometrietests (Vitest, fast-check)
npx playwright install   # einmalig
npm run test:e2e         # baut und testet den Produktions-Build unter dem Pages-Unterpfad
npm run build            # Ausgabe in dist/
```

Einstieg: [AGENTS.md](AGENTS.md), [HANDOVER.md](HANDOVER.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (englisch). Mitwirken: [CONTRIBUTING.md](CONTRIBUTING.md).

## Veröffentlichung (GitHub Pages)

Die Seite ist statisch und mit `base: '/radiator-fan-generator/'` gebaut. `.github/workflows/deploy.yml` veröffentlicht bei Pushes auf `main`; Pages steht auf „GitHub Actions“. Maintainer sollten `main` schützen, sodass es sich nur über geprüfte Pull Requests ändert.

## Lizenz

**Apache License 2.0** – siehe [LICENSE](LICENSE) und [ADR-0006](docs/adr/0006-no-license-assigned.md). Die STL-Dateien, Stücklisten und Anleitungen, die die Anwendung für Sie erzeugt, sind **Ihr Ergebnis**; das Projekt erhebt keinerlei Rechte daran.
