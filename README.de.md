# Heizkörper-Lüfter-Generator

Erzeugt **3D-druckbare Lüfterhalterungen für Plattenheizkörper** aus wenigen Messwerten – komplett im Browser.
Sie geben die lichte Öffnung Ihres Heizkörpers ein, wählen einen Standard-PC-Lüfter, legen Magnete und Drucker fest, prüfen die Baugruppe in 3D und laden
geprüfte STL-Dateien, Kalibrierdrucke, eine Stückliste und eine Montageanleitung herunter.

Englische Version: [README.md](README.md) · Live-Seite (sobald die Maintainer Pages aktivieren): <https://ct-open-source.github.io/radiator-fan-generator/>

> **Experimentell.** Die mechanische Konstruktion ist durch **keinen** physischen Test validiert, und es wurde kein Slicer auf die Ausgabe angewendet.
> Drucken Sie zuerst die Kalibrierteile, prüfen Sie die Haltekraft an Ihrem eigenen Heizkörper und beurteilen Sie Material und Temperatur selbst.
> PLA wird in der Nähe einer Wärmequelle nicht empfohlen. Das Werkzeug zertifiziert kein sicherheitsgeprüftes Produkt. Details: [docs/VALIDATION.md](docs/VALIDATION.md) (englisch).

## Was heute funktioniert

- Heizkörpermaße: Öffnungstiefe, Abdeckungsbreite, verfügbare Höhe – mit technischen Zeichnungen erklärt.
- Lüfterkatalog 40–140 mm mit **Live-Kompatibilität**: Jede Größe zeigt, ob sie passt, wie viele passen und _warum nicht_ (mit Zahlen).
- Gleichmäßige Lüfterbelegung (Maximum oder eigene Anzahl), automatische Aufteilung in Module, die auf Ihr Druckbett passen; gleiche Module werden nur einmal exportiert.
- **Seitliche Scheibenmagnete** mit zweistufiger Tasche (Aussparung für die Abdeckung + Magnettasche + Klebeauflage + Rückwand), separate **Abdeckscheiben** und dynamische Grenzen für Magnetdurchmesser und -dicke.
- **Lüfterschrauben** mit echter Geometrie: Schraubendome und Sacklöcher im Lochabstand des Katalogs.
- Interaktive 3D-Vorschau (Drehen, Zoomen, Verschieben, Ansichten, perspektivisch/orthografisch, Ebenen, Explosionsansicht, Modulauswahl), erzeugt in einem Web Worker.
- **Kalibrierdrucke** aus Ihrer Konfiguration (Magnettasche, Abdeckungsaussparung, Schrauben-Vorloch, Passstück für die Heizkörperöffnung).
- Binäres STL, jede Datei nachgeprüft (wasserdicht, Umlaufrichtung, Volumen, ein Körper); ZIP-Paket mit `stl/`, `calibration/`, `configuration.json`, `bill-of-materials.txt`, `assembly-instructions.html`, `README.txt`.
- Deutsche und englische Oberfläche, Dezimalpunkt oder -komma, JSON-Import/-Export, Links zum Teilen, lokale Speicherung (löschbar). Kein Server, kein Konto, kein Tracking, kein CDN.

## Noch nicht umgesetzt (bitte beachten)

Magnete nach oben · nachgiebige Klemmbefestigung · Gummientkopplung und Clips für Lüfter · mechanische **Modulverbinder** (die Module sind getrennt) · Hindernisse im Heizkörper · Kabelführung und Zubehör · eigene Lüfterdefinitionen · eigener Abstand / materialsparende Belegung · Eckenradius und Fasen · Schnittansicht.
Den vollständigen, ehrlichen Stand finden Sie in [docs/ROADMAP.md](docs/ROADMAP.md) und [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) (englisch).

## Benutzung

1. Messen Sie den **lichten Innenraum** des Heizkörpers an der **engsten** Stelle (siehe die Zeichnungen „So wird gemessen“ in der App).
2. Geben Sie Öffnungstiefe, Abdeckungsbreite und verfügbare Höhe ein; wählen Sie Lüftergröße und -dicke.
3. Legen Sie Magnetdurchmesser/-dicke fest (Grenzen werden angezeigt) und das Bauvolumen Ihres Druckers.
4. Prüfen Sie Vorschau und Meldungen. Laden Sie dann das ZIP herunter und folgen Sie `assembly-instructions.html`; **drucken Sie zuerst die Kalibrierteile**.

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

Die Seite ist statisch und mit `base: '/radiator-fan-generator/'` gebaut. `.github/workflows/deploy.yml` veröffentlicht bei Pushes auf `main`.
**Schritte für die Maintainer (nicht von den Entwicklern erledigt):** unter _Settings → Pages_ _Source = GitHub Actions_ wählen; `main` schützen, sodass es sich nur über geprüfte Pull Requests ändert.
Die Workflows sind auf GitHub noch nicht gelaufen; beim ersten Lauf sind kleine Korrekturen zu erwarten.

## Lizenz

**Es wurde noch keine Lizenz vergeben** – das ist eine Entscheidung der Maintainer. Eine Empfehlung (Software vs. erzeugte Modelle/Dokumentation) steht in [docs/adr/0006-no-license-assigned.md](docs/adr/0006-no-license-assigned.md) (englisch).
Bis dahin sind standardmäßig alle Rechte vorbehalten.
