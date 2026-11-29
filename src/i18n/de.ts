import type { Messages } from './en';

export const de: Messages = {
  'app.title': 'Heizkörper-Lüfter-Generator',
  'app.subtitle': 'Erzeugt 3D-druckbare Lüfterhalterungen für Plattenheizkörper',
  'app.experimental':
    'Experimentell: Die mechanische Konstruktion ist noch nicht durch physische Tests validiert. Drucken Sie zuerst die Kalibrierteile und prüfen Sie die Haltekraft, bevor Sie sich auf das Ergebnis verlassen. Dieses Werkzeug zertifiziert kein sicherheitsgeprüftes Produkt.',
  'app.skipToContent': 'Zur Konfiguration springen',
  'app.language': 'Sprache',

  'actions.reset': 'Auf Standardwerte zurücksetzen',
  'actions.exportJson': 'Einstellungen exportieren (JSON)',
  'actions.importJson': 'Einstellungen importieren (JSON)',
  'actions.copyLink': 'Link zum Teilen kopieren',
  'actions.linkCopied': 'Link kopiert',
  'actions.linkCopyFailed':
    'Automatisches Kopieren nicht möglich. Der Link steht in der Adressleiste.',
  'actions.clearStored': 'Lokal gespeicherte Einstellungen löschen',
  'actions.clearedStored': 'Lokal gespeicherte Einstellungen wurden gelöscht.',
  'actions.imported': 'Einstellungen importiert.',
  'actions.importFailed': 'Die Datei konnte nicht importiert werden:',
  'actions.apply': 'Übernehmen',

  'section.radiator': '1. Heizkörpermaße',
  'section.fans': '2. Lüfter',
  'section.attachment': '3. Befestigung am Heizkörper',
  'section.fanMounting': '4. Befestigung der Lüfter',
  'section.printer': '5. 3D-Drucker',
  'section.advanced': '6. Erweiterte Einstellungen',
  'section.preview': 'Vorschau',
  'section.summary': 'Zusammenfassung der Baugruppe',
  'section.downloads': 'Download',
  'section.compat': 'Lüfter-Kompatibilität',
  'section.notices': 'Hinweise und Warnungen',

  'field.openingDepthMm': 'Öffnungstiefe',
  'field.openingDepthMm.hint':
    'Lichter Abstand zwischen den beiden Heizkörperwänden an der ENGSTEN Stelle des Einschubwegs (Y).',
  'field.coverageWidthMm': 'Abdeckungsbreite',
  'field.coverageWidthMm.hint': 'Länge des abzudeckenden Heizkörperabschnitts (X).',
  'field.availableHeightMm': 'Verfügbare Einbauhöhe',
  'field.availableHeightMm.hint':
    'Freier vertikaler Raum im Heizkörper, vom tiefsten bis zum höchsten nutzbaren Punkt (Z).',
  'field.installClearancePerSideMm': 'Seitenspiel (je Seite)',
  'field.installClearancePerSideMm.hint':
    'Abstand zwischen der Modulseite und der Heizkörperwand. Kleinere Abstände halten die Magnete näher am Metall.',
  'field.heightClearanceMm': 'Höhenreserve (gesamt)',
  'field.heightClearanceMm.hint':
    'Vertikaler Freiraum, der für das Einsetzen von der Einbauhöhe abgezogen wird.',
  'field.fanSizeMm': 'Lüftergröße',
  'field.fanThicknessMm': 'Lüfterdicke',
  'field.fanThicknessMm.hint': 'Rahmendicke Ihres Lüfters; 25 mm sind üblich.',
  'field.populationMode': 'Anzahl der Lüfter',
  'field.population.max': 'Maximum (so viele wie möglich)',
  'field.population.count': 'Eigene Anzahl (gleichmäßig verteilt)',
  'field.fanCount': 'Lüfteranzahl',
  'field.method': 'Methode',
  'field.method.magnet-side': 'Seitliche Magnete (halten an den Heizkörperwänden)',
  'field.method.screws': 'Lüfterschrauben (selbstschneidend, von der Lüfterseite)',
  'field.magnetDiameterMm': 'Magnetdurchmesser',
  'field.magnetThicknessMm': 'Magnetdicke',
  'field.magnetDiameterMm.hint':
    'Gewöhnlicher Scheibenmagnet. Maximum für diese Konfiguration: {max} mm.',
  'field.magnetThicknessMm.hint': 'Maximum für diese Konfiguration: {max} mm.',
  'field.buildPlateXMm': 'Druckbett X',
  'field.buildPlateYMm': 'Druckbett Y',
  'field.maxPrintHeightZMm': 'Maximale Druckhöhe Z',
  'field.marginPerSideMm': 'Sicherheitsrand (je Seite)',
  'field.nozzleDiameterMm': 'Düsendurchmesser',
  'field.plateThicknessMm': 'Plattendicke',
  'field.wallThicknessMm': 'Wandstärke',
  'field.fanClearancePerSideMm': 'Lüfterspiel (je Seite)',
  'field.magnetPocketDiametralClearanceMm': 'Magnettasche-Spiel (Durchmesser)',
  'field.magnetPocketAxialClearanceMm': 'Magnettasche-Spiel (axial)',
  'field.coverThicknessMm': 'Dicke der Abdeckscheibe',
  'field.coverDiametralClearanceMm': 'Abdeckscheiben-Spiel (Durchmesser)',
  'field.bondingSurfaceWidthMm': 'Breite der Klebefläche (radial)',
  'field.minBackingThicknessMm': 'Mindestdicke der Rückwand',
  'field.screwPilotDiameterMm': 'Durchmesser des Schrauben-Vorlochs',
  'field.screwPadHeightMm': 'Höhe der Schraubendome',
  'field.screwTopSkinMm': 'Geschlossene Haut über dem Vorloch',
  'field.teardropPockets': 'Tropfenform-Dach an waagerechten Taschen (ohne Stützmaterial)',
  'field.advanced.note':
    'Alle folgenden Werte sind vorläufige Konstruktionswerte und nicht experimentell validiert. Ändern Sie sie nur zur Kalibrierung.',
  'unit.mm': 'mm',
  'field.invalidNumber': 'Geben Sie eine Zahl ein, z. B. 12,5 oder 12.5.',

  'compat.fits': 'passt, bis zu {max} Lüfter',
  'compat.fitsRecommended': 'passt, bis zu {max} Lüfter (empfohlen: größter passender)',
  'compat.noFit': 'passt nicht',
  'compat.none': 'Kein Katalog-Lüfter passt zu dieser Konfiguration. Siehe die Erklärungen oben.',
  'compat.sizeLabel': '{size} mm',

  'summary.fanCount': 'Verbaute Lüfter',
  'summary.maxFans': 'Maximum für diese Lüftergröße',
  'summary.modules': 'Gedruckte Module',
  'summary.uniqueParts': 'Verschiedene gedruckte Teile',
  'summary.maxPartSize': 'Größtes gedrucktes Teil (X × Y × Z)',
  'summary.assemblyHeight': 'Bauhöhe (Lüfter + Modul)',
  'summary.availableHeight': 'Verfügbare Höhe nach Reserve',
  'summary.magnetsTotal': 'Benötigte Magnete',
  'summary.coversTotal': 'Benötigte Abdeckscheiben',
  'summary.magnetLimits': 'Magnetgrenzen für diese Konfiguration',
  'summary.magnetLimitsValue': 'Durchmesser ≤ {d} mm, Dicke ≤ {t} mm',
  'summary.volume': 'Volumen des Vollkörpermodells (alle Teile)',
  'summary.mass': 'Ca. Vollmasse (1,27 g/cm³, PETG-ähnlich)',
  'summary.massNote':
    'Nur Wert des Vollkörpermodells. Der tatsächliche Filamentverbrauch hängt von den Slicer-Einstellungen ab (Wände, Füllung).',
  'summary.pitch': 'Lüfterabstand (Mitte zu Mitte)',
  'summary.zone': 'Breite der Abstandszone',
  'summary.generation': 'Erzeugt in {ms} ms',
  'summary.noResult': 'Noch kein gültiges Ergebnis.',
  'summary.textFallbackTitle': 'Textzusammenfassung (3D-Vorschau nicht verfügbar)',
  'summary.selectedModule': 'Ausgewähltes Modul',
  'summary.moduleInfo':
    'Modul {index}: {fans} Lüfter, Länge {length} mm, {magnets} Magnetposition(en)',

  'status.generating': 'Geometrie wird erzeugt …',
  'status.generatingStage.loading-kernel': 'Geometriekern wird geladen …',
  'status.generatingStage.solving': 'Anordnung wird berechnet …',
  'status.generatingStage.generating': 'Körper werden erzeugt …',
  'status.generatingStage.validating': 'Netze werden geprüft …',
  'status.stale':
    'Die Vorschau ist veraltet: Die Einstellungen wurden geändert. Downloads sind deaktiviert, bis die neue Geometrie fertig ist.',
  'status.invalid':
    'Die aktuellen Einstellungen sind ungültig. Die letzte gültige Vorschau wird abgeblendet angezeigt. Downloads sind deaktiviert.',
  'status.ready': 'Die Geometrie ist aktuell und geprüft.',
  'status.workerCrashed':
    'Der Geometrie-Worker wurde unerwartet beendet und neu gestartet. Ändern Sie einen Wert, um es erneut zu versuchen.',

  'viewer.label': 'Interaktive 3D-Vorschau der erzeugten Baugruppe',
  'viewer.unavailable':
    'Die 3D-Vorschau ist in diesem Browser nicht verfügbar: {reason}. Alle Einstellungen und Downloads funktionieren weiterhin.',
  'viewer.contextLost':
    'Der Grafikkontext ging verloren. Der Browser kann ihn eventuell automatisch wiederherstellen.',
  'viewer.fit': 'Auf Modell zoomen',
  'viewer.reset': 'Kamera zurücksetzen',
  'viewer.view.iso': 'Isometrisch',
  'viewer.view.top': 'Oben',
  'viewer.view.front': 'Vorne',
  'viewer.view.side': 'Seite',
  'viewer.projection': 'Projektion',
  'viewer.perspective': 'Perspektivisch',
  'viewer.orthographic': 'Orthografisch',
  'viewer.show.modules': 'Gedruckte Module',
  'viewer.show.fans': 'Referenz: Lüfter (nicht exportiert)',
  'viewer.show.magnets': 'Referenz: Magnete und Abdeckscheiben',
  'viewer.show.radiator': 'Referenz: Heizkörperwände (nicht exportiert)',
  'viewer.explode': 'Explosionsansicht',
  'viewer.legend':
    'Achsen: X rot (entlang des Heizkörpers), Y grün (Tiefe), Z blau (oben). Klicken Sie auf ein Modul, um es auszuwählen.',

  'downloads.zip': 'Komplettpaket herunterladen (ZIP)',
  'downloads.stl': 'STL herunterladen',
  'downloads.quantity': '×{count}',
  'downloads.disabled': 'Downloads sind deaktiviert: {reason}',
  'downloads.reason.stale': 'die Geometrie ist veraltet',
  'downloads.reason.invalid': 'die Konfiguration ist ungültig',
  'downloads.reason.generating': 'die Geometrie wird gerade erzeugt',
  'downloads.reason.noResult': 'es gibt noch keine gültige Geometrie',
  'downloads.reason.exportInvalid': 'ein erzeugtes Netz hat die Prüfung nicht bestanden',
  'downloads.unitsNote': 'STL-Dateien enthalten keine Einheit. Alle Koordinaten sind Millimeter.',
  'downloads.part.module': 'Modul',
  'downloads.part.cover': 'Magnet-Abdeckscheibe',
  'downloads.zipFailed': 'Das ZIP-Paket konnte nicht erstellt werden.',

  'notice.material':
    'Material: PLA wird für Installationen in der Nähe einer Wärmequelle nicht empfohlen. PETG oder ASA können je nach tatsächlicher Oberflächentemperatur und Belastung geeignet sein; Kunststoffe kriechen unter Dauerlast schon unterhalb ihrer Glasübergangstemperatur. Prüfen Sie die Temperatur Ihres Heizkörpers und das Datenblatt Ihres Filaments.',
  'notice.magnets':
    'Magnete: Die Haltekraft lässt sich nicht allein aus der Magnetgröße berechnen. Abdeckscheibe, Lack, Stahlgeometrie und Temperatur verringern sie; seitliche Magnete werden auf Scherung belastet. Neodym-Magnete verlieren oberhalb ihrer Nenntemperatur dauerhaft an Kraft. Prüfen Sie die Haltekraft immer an Ihrem Heizkörper und erwägen Sie eine zusätzliche Sicherung.',
  'notice.calibration':
    'Drucken Sie zuerst die Kalibrierteile. Ein passender Kalibrierdruck bestätigt nur die Maße; er belegt weder Langzeitsicherheit noch thermische Stabilität.',
  'notice.fanVariation':
    'Lüftermaße unterscheiden sich zwischen Herstellern. Prüfen Sie Lochabstand und -durchmesser Ihres Lüfters mit einer Schieblehre.',
  'notice.passiveAirflow':
    'Lüftermodule behindern die passive Konvektion bei ausgeschalteten Lüftern teilweise; im Betrieb verringern sie die Umströmung. Luftstrom oder Heizleistung werden nicht berechnet.',

  'diag.severity.error': 'Fehler',
  'diag.severity.warning': 'Warnung',
  'diag.severity.info': 'Hinweis',
  'diag.input.notANumber': 'Muss eine Zahl sein.',
  'diag.input.notAnInteger': 'Muss eine ganze Zahl sein.',
  'diag.input.outOfRange': 'Muss zwischen {min} und {max} liegen (eingegeben: {value}).',
  'diag.input.notABoolean': 'Muss wahr oder falsch sein.',
  'diag.input.unsupportedOption': 'Nicht unterstützte Option. Erlaubt: {allowed}.',
  'diag.input.unsupportedFanSize': 'Nicht unterstützte Lüftergröße. Verfügbar: {allowed} mm.',
  'diag.input.notAnObject': 'Ein Objekt wurde erwartet.',
  'diag.input.badSchemaVersion': 'schemaVersion fehlt oder ist ungültig.',
  'diag.input.newerSchema':
    'Diese Datei verwendet Schema-Version {found}, diese App-Version unterstützt bis {supported}.',
  'diag.input.noMigrationPath': 'Kein Migrationspfad von Schema-Version {from}.',
  'diag.input.tooLarge': 'Die Datei ist zu groß für eine gültige Konfiguration.',
  'diag.input.invalidJson': 'Die Datei ist kein gültiges JSON.',
  'diag.input.missingUsingDefault': 'Nicht gesetzt, Standardwert wird verwendet.',
  'diag.input.groupMissingUsingDefaults':
    'Abschnitt nicht gesetzt, Standardwerte werden verwendet.',
  'diag.input.unknownFieldIgnored': 'Unbekanntes Feld wurde ignoriert.',
  'diag.fan.depthTooSmall':
    'Ein {fan}-mm-Lüfter braucht {required} mm Modultiefe, verfügbar sind nur {available} mm. Vergrößern Sie die Öffnungstiefe oder wählen Sie einen kleineren Lüfter.',
  'diag.fan.heightTooSmall':
    'Lüfter plus Modul brauchen {required} mm Höhe, verfügbar sind nur {available} mm (nach Höhenreserve). Wählen Sie einen dünneren Lüfter oder einen kleineren Magneten oder vergrößern Sie die Einbauhöhe.',
  'diag.fan.screwPadOutsidePlate':
    'Die Schraubendome eines {fan}-mm-Lüfters würden über die Platte hinausragen. Verringern Sie Wandstärke oder Vorlochdurchmesser.',
  'diag.fan.screwPadHitsOpening':
    'Die Schraubendome eines {fan}-mm-Lüfters würden die Luftöffnung schneiden.',
  'diag.fan.noRoomAlongCoverage':
    'Ein {fan}-mm-Lüfter samt Abstandszonen braucht {required} mm entlang des Heizkörpers, die Abdeckungsbreite beträgt aber {available} mm. Vergrößern Sie die Abdeckungsbreite oder verwenden Sie einen kleineren Magneten oder Lüfter.',
  'diag.fan.suggestAlternative': 'Eine passende Alternative ist der {suggested}-mm-Lüfter.',
  'diag.print.depthExceedsBuildPlate':
    'Die Modultiefe von {required} mm passt nicht auf die nutzbare Druckbettbreite von {available} mm.',
  'diag.print.pitchExceedsBuildPlate':
    'Ein {fan}-mm-Lüfterabschnitt braucht {required} mm entlang des Heizkörpers, die nutzbare Druckbettlänge beträgt aber {available} mm.',
  'diag.print.heightExceedsBuildVolume':
    'Das Modul ist {required} mm hoch, der Drucker erlaubt {available} mm.',
  'diag.magnet.thicknessTooLarge':
    'Dieser Magnet ist für die Modultiefe zu dick. Maximale Dicke: {max} mm.',
  'diag.magnet.diameterTooLargeForHeight':
    'Dieser Magnetdurchmesser passt nicht in die verfügbare Höhe. Maximaler Durchmesser: {max} mm. Ein dünnerer Lüfter oder mehr Höhe erlaubt größere Magnete.',
  'diag.magnet.diameterTooLargeForZone':
    'Dieser Magnetdurchmesser passt nicht in die Abstandszone zwischen den Lüftern. Maximaler Durchmesser: {max} mm. Weniger Lüfter lassen breitere Zonen.',
  'diag.layout.countExceedsMax':
    'Sie haben {requested} Lüfter angefordert, mit dieser Magnetgröße und diesem Druckvolumen passen höchstens {max}.',
  'diag.layout.failed': 'Für diese Einstellungen wurde keine gültige Anordnung gefunden.',
  'diag.geometry.notGenerated':
    'Es wurde keine Geometrie erzeugt, weil die Konfiguration ungültig ist.',
  'diag.geometry.kernelFailure':
    'Der Geometriekern ist fehlgeschlagen. Versuchen Sie andere Werte oder laden Sie die Seite neu.',
  'diag.export.invalidMesh':
    'Das erzeugte Netz {feature} hat die Prüfung nicht bestanden: {problems}',
  'diag.export.disconnectedParts': 'Das Teil {feature} besteht aus {count} getrennten Stücken.',
  'diag.export.exceedsBuildVolume': 'Das Teil {feature} passt nicht in das nutzbare Druckvolumen.',
  'diag.browser.noWebGL': '3D-Vorschau nicht verfügbar.',
  'diag.export.calibrationSkipped':
    'Das Kalibrierteil {feature} wurde übersprungen, weil es nicht erzeugt oder geprüft werden konnte.',

  'zip.readme': 'README',
};
