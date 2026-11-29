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
  'downloads.part.calibration': 'Kalibrierteil',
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

  'diagram.title': 'So wird gemessen',
  'diagram.intro':
    'Messen Sie den lichten INNENRAUM, nicht die Außenmaße des Heizkörpers. Nehmen Sie jeden Wert an der engsten Stelle entlang des Weges, den die Module nehmen, einschließlich Falzkanten, Halterungen und Rohren.',
  'diagram.cross.title': 'Querschnitt entlang des Heizkörpers (X-Achse)',
  'diagram.cross.desc':
    'Zwei senkrechte Heizkörperplatten mit einem Spalt dazwischen. Die Öffnungstiefe ist der lichte waagerechte Abstand zwischen den Platten (Y). Die verfügbare Höhe ist der freie senkrechte Raum (Z). Im Spalt ist ein Modul mit Lüfter unter der Platte und Magneten an beiden Seiten dargestellt.',
  'diagram.panel': 'Platte',
  'diagram.opening': 'Öffnungstiefe (Y)',
  'diagram.height': 'Verfügbare Höhe (Z)',
  'diagram.narrowest': 'an der engsten Stelle messen',
  'diagram.fan': 'Lüfter',
  'diagram.plate': 'Platte',
  'diagram.magnet': 'Magnet + Abdeckung',
  'diagram.outside': 'NICHT die Außentiefe des Heizkörpers',
  'diagram.side.title': 'Seitenansicht entlang des Heizkörpers (Y-Achse)',
  'diagram.side.desc':
    'Ein langer Heizkörper mit hervorgehobenem Abschnitt. Die Abdeckungsbreite ist die Länge des Abschnitts, den die Lüftermodule abdecken sollen.',
  'diagram.coverage': 'Abdeckungsbreite (X)',
  'diagram.radiatorLength': 'Heizkörper',
  'diagram.pocket.title': 'Querschnitt der Magnettasche',
  'diagram.pocket.desc':
    'Vom Heizkörpermetall nach innen: ein kleiner Luftspalt, die gedruckte Abdeckscheibe, der Neodym-Magnet und die tragende Rückwand. Die Abdeckscheibe sitzt in einer weiteren Aussparung und ist auf eine gedruckte Auflage rund um die Magnetkammer geklebt.',
  'diagram.pocket.metal': 'Heizkörpermetall',
  'diagram.pocket.gap': 'Spalt',
  'diagram.pocket.cover': 'Abdeckscheibe (geklebt, Kunststoff auf Kunststoff)',
  'diagram.pocket.magnet': 'Magnet',
  'diagram.pocket.backing': 'Rückwand',
  'diagram.pocket.ledge': 'Auflage',

  'bom.title': 'Stückliste',
  'bom.generatedBy': 'Erzeugt von {generator}',
  'bom.section.purchased': 'Zu kaufende Teile',
  'bom.section.printed': 'Zu druckende Teile',
  'bom.section.calibration': 'Kalibrierteile (zuerst drucken, optional)',
  'bom.section.consumables': 'Verbrauchsmaterial',
  'bom.section.estimates': 'Schätzwerte',
  'bom.fans': '{count}× PC-Lüfter {size} × {size} × {thickness} mm',
  'bom.magnets': '{count}× Neodym-Scheibenmagnet, Durchmesser {d} mm × Dicke {t} mm',
  'bom.screws':
    '{count}× selbstschneidende Lüfterschraube, Gewindedurchmesser ca. {dia} mm, Länge ca. {len} mm (Vorloch {pilot} mm)',
  'bom.adhesive':
    'Für Ihren Kunststoff geeigneter Kleber (z. B. Cyanacrylat) für die Abdeckscheiben',
  'bom.printedPart': '{count}× {file}',
  'bom.volume': 'Volumen des Vollkörpermodells aller gedruckten Teile: {volume} cm³',
  'bom.mass': 'Ungefähre Vollmasse bei {density} g/cm³: {mass} g',
  'bom.noCoverNote':
    'Die Abdeckscheiben sind eigene Teile und oben mit ihrer Stückzahl aufgeführt.',

  'instr.title': 'Montageanleitung',
  'instr.intro':
    'Diese Anleitung passt zu Ihrer Konfiguration: {fans} × {size}-mm-Lüfter, {modules} Modul(e), {magnets} Magnet(e) mit {d} × {t} mm.',
  'instr.step1.title': 'Zuerst die Kalibrierteile drucken',
  'instr.step1.text':
    'Drucken Sie die Dateien im Ordner calibration. Sie verwenden exakt Ihre Einstellungen. Prüfen Sie, ob der Magnet ohne Kraft in die passende Taschenvariante gleitet, aber seitlich nicht herausfallen kann, ob die Abdeckscheibe bündig in ihrer Aussparung liegt, ob Ihre Schraube im Vorloch ein sauberes Gewinde schneidet und ob das Passstück in die Heizkörperöffnung passt. Die Varianten sind mit 1 bis 5 Punkten markiert. Passt eine andere Variante besser, ändern Sie das Spiel in den erweiterten Einstellungen und erzeugen Sie neu. Ein guter Sitz bestätigt nur die Maße; er belegt weder Haltekraft noch Langzeitsicherheit oder Hitzebeständigkeit.',
  'instr.step2.title': 'Module und Abdeckscheiben drucken',
  'instr.step2.text':
    'Drucken Sie jedes Teil wie exportiert (Platte flach auf dem Druckbett). Die Stückzahlen stehen in der Stückliste. Düsendurchmesser in Ihren Einstellungen: {nozzle} mm. Stützmaterial ist nicht vorgesehen; waagerechte Magnettaschen haben ein 45°-Tropfendach. Verwenden Sie ein für die Heizkörpertemperatur geeignetes Material: PLA wird in der Nähe einer Wärmequelle nicht empfohlen; PETG oder ASA können je nach tatsächlicher Temperatur und Belastung geeignet sein. Prüfen Sie die Oberflächentemperatur Ihres Heizkörpers.',
  'instr.step2.noTeardrop':
    'Tropfendächer sind in Ihren Einstellungen ausgeschaltet. Die waagerechten Magnettaschen brauchen dann Stützmaterial oder Brücken, die Ihr Drucker beherrschen muss.',
  'instr.step3.title': 'Magnete einsetzen',
  'instr.step3.text':
    'Setzen Sie je einen Magneten von der Heizkörperseite in jede Tasche. Halten Sie alle Magnete einer Seite gleich ausgerichtet und gehen Sie vorsichtig damit um: Neodym-Magnete können Haut einklemmen und splittern. Halten Sie sie von Elektronik und Herzschrittmachern fern.',
  'instr.step4.title': 'Abdeckscheiben einkleben',
  'instr.step4.text':
    'Tragen Sie etwas Kleber auf die gedruckte Auflage rund um den Magneten auf (Kunststoff auf Kunststoff, nicht auf den Magneten) und drücken Sie die Abdeckscheibe so in die Aussparung, dass sie bündig abschließt. Lassen Sie den Kleber vollständig aushärten. Die Abdeckung hält den Magneten unverlierbar.',
  'instr.step5.title': 'Lüfter montieren',
  'instr.step5.text':
    'Montieren Sie jeden Lüfter unter der Platte, mit dem Luftstrompfeil am Lüfterrahmen in Richtung Platte (Luftstrom nach +Z, im Heizkörper nach oben). Drehen Sie die vier selbstschneidenden Schrauben von der Lüfterseite in die Vorlöcher. Nicht überdrehen. Führen Sie das Kabel auf der gewünschten Seite aus dem Modul.',
  'instr.step6.title': 'Im Heizkörper montieren',
  'instr.step6.text':
    'Setzen Sie die Module von links nach rechts ein, wie in der 3D-Vorschau gezeigt. In dieser Version sind die Module nicht miteinander verbunden; jedes Modul hält sich mit seinen eigenen Magneten. Es werden keine Teile zur Kabelführung erzeugt.',
  'instr.step7.title': 'Vor dem Vertrauen testen',
  'instr.step7.text':
    'Prüfen Sie bei ausgeschalteten Lüftern von Hand, dass jedes Modul fest sitzt und weder rutschen noch fallen kann, auch bei warmem Heizkörper. Die magnetische Haltekraft hängt von Abdeckscheibe, Lack, Stahlgeometrie und Temperatur ab und kann hier nicht berechnet werden. Erwägen Sie eine zusätzliche Sicherung. Lassen Sie keinen Lüfter unbeaufsichtigt laufen, bevor Sie den Einbau geprüft haben.',
  'instr.step8.title': 'Sicherheitshinweis',
  'instr.step8.text':
    'Dieser Generator zertifiziert kein sicherheitsgeprüftes Produkt. Sie sind selbst dafür verantwortlich, Materialeignung, Temperatur und Befestigung für Ihre Installation zu prüfen.',
  'readme.text':
    'Paket des Heizkörper-Lüfter-Generators\n\nstl/            druckbare Teile (STL, Einheit: Millimeter)\ncalibration/    kleine Testdrucke (optional, zuerst drucken)\nconfiguration.json   verwendete Einstellungen (in der Web-App wieder importierbar)\nbill-of-materials.txt   was zu kaufen und zu drucken ist\nassembly-instructions.html   im Browser öffnen\n\nSTL-Dateien enthalten keine Einheit; alle Koordinaten sind Millimeter.\nDie Konstruktion ist experimentell und nicht durch physische Tests validiert.\n',
};
