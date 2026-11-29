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
  'section.advanced': '7. Erweiterte Einstellungen',
  'section.optional': '6. Optionale Funktionen',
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
  'field.installClearancePerSideMm': 'Seitenspiel (je Seite)',
  'field.installClearancePerSideMm.hint':
    'Abstand zwischen der Modulseite und der Heizkörperwand. Kleinere Abstände halten die Magnete näher am Metall.',
  'field.heightClearanceMm': 'Höhenreserve (gesamt)',
  'field.fanSizeMm': 'Lüftergröße',
  'field.fanThicknessMm': 'Lüfterdicke',
  'field.fanThicknessMm.hint': 'Rahmendicke Ihres Lüfters; 25 mm sind üblich.',
  'field.populationMode': 'Anzahl der Lüfter',
  'field.population.max': 'Maximum (so viele wie möglich)',
  'field.population.count': 'Eigene Anzahl (gleichmäßig verteilt)',
  'field.fanCount': 'Lüfteranzahl',
  'field.method': 'Methode',
  'field.method.magnet-side': 'Seitliche Magnete (halten an den Heizkörperwänden)',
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

  'field.availableHeightMm': 'Verfügbare Einbauhöhe (optional)',
  'field.availableHeightMm.hint':
    'Freier vertikaler Raum im Heizkörper (Z). Nur ein Hinweis: Er verhindert nie einen Entwurf. Ist die Baugruppe höher, werden Sie gewarnt, dass sie wahrscheinlich oben oder unten aus dem Heizkörper herausragt.',
  'field.heightKnown': 'Ich kenne die verfügbare Höhe',
  'field.obstructions': 'Hindernisse im Heizkörper',
  'field.obstructions.hint':
    'Rohre, Halterungen, Falzkanten oder Lamellen als Quader im Baugruppen-Koordinatensystem: X entlang des Heizkörpers, Y von der ersten Wand, Z vom tiefsten Punkt der Baugruppe. Lüfter werden um sie herum platziert; sonst werden sie aus der Platte ausgespart.',
  'field.obstruction.title': 'Hindernis {index}',
  'field.obstruction.add': 'Hindernis hinzufügen',
  'field.obstruction.remove': 'Hindernis {index} entfernen',
  'field.obstruction.xStartMm': 'Start X',
  'field.obstruction.widthMm': 'Breite X',
  'field.obstruction.yStartMm': 'Start Y',
  'field.obstruction.depthMm': 'Tiefe Y',
  'field.obstruction.zStartMm': 'Start Z',
  'field.obstruction.heightMm': 'Höhe Z',
  'field.placement': 'Lüfterposition',
  'field.placement.under-plate': 'Unter der Platte (Schrauben von oben)',
  'field.placement.inline':
    'Zwischen den Magneten, auf der Platte (niedriger; Schrauben von unten)',
  'field.placement.hint':
    'Zwischen den Magneten verringert die Gesamthöhe, weil die Lüfter neben den Magnetdomen statt unter ihnen stehen.',
  'field.population.spacing': 'Eigener Abstand zwischen den Lüftern',
  'field.population.material-saving': 'Materialsparend (nur die Befestigungsabschnitte)',
  'field.spacingMm': 'Abstand zwischen den Lüftern (Kante zu Kante)',
  'field.emptySlots': 'Nicht belegte Lüfterpositionen',
  'field.emptySlots.none': 'Lüfter gleichmäßig verteilen (keine leeren Positionen)',
  'field.emptySlots.closed': 'Geschlossene Blindabschnitte',
  'field.emptySlots.open': 'Offene Abschnitte (keine Platte)',
  'field.emptySlots.future': 'Für spätere Lüfter vorbereitet (mit Blindstopfen)',
  'field.customFan.enabled': 'Eigene Lüfterdefinition verwenden',
  'field.customFan.hint':
    'Geben Sie die Maße Ihres eigenen Lüfters ein. Messen Sie mit der Schieblehre; nichts davon ist überprüft.',
  'field.customFan.sizeMm': 'Rahmengröße',
  'field.customFan.mountingHoleSpacingMm': 'Lochabstand (Mitte zu Mitte)',
  'field.customFan.mountingHoleDiameterMm': 'Lochdurchmesser',
  'field.customFan.airflowOpeningDiameterMm': 'Durchmesser der Luftöffnung in der Platte',
  'field.method.magnet-up': 'Magnete nach oben (halten an einer Stahlfläche darüber)',
  'field.method.magnet-side-up': 'Seitliche Magnete und Magnete nach oben',
  'field.method.press-fit': 'Klemmbefestigung ohne Magnete (Federarme)',
  'field.method.magnet-side-press-fit': 'Seitliche Magnete plus Federarme',
  'field.attachment.upHint':
    'Magnete nach oben brauchen eine Stahlfläche über dem Modul in der eingegebenen Einbauhöhe. Prüfen Sie, dass sie existiert.',
  'field.magnetSitesPerModuleOverride': 'Magnetpositionen je Modul (erweitert)',
  'field.magnetSitesPerModuleOverride.hint':
    'Leer = automatisch. Jede Position trägt zwei Magnete (einen je Seite); weniger Positionen sparen Magnete, verringern aber die Halterung.',
  'field.compliant.preloadMm': 'Federvorspannung (Übermaß je Seite)',
  'field.compliant.travelMm': 'Federweg',
  'field.compliant.thicknessMm': 'Dicke des Federarms',
  'field.compliant.armLengthMm': 'Länge des Federarms',
  'field.compliant.heightMm': 'Höhe des Federarms',
  'field.compliant.padLengthMm': 'Länge des Kontaktpads',
  'field.compliant.padRecess': 'Aussparung für ein Gummi-/Silikon-Kontaktpad',
  'field.compliant.padRecessDepthMm': 'Tiefe der Pad-Aussparung',
  'field.compliant.note':
    'Die Klemmbefestigung ist experimentell: Geschätzte Dehnung und Kraft nutzen die Balkentheorie mit angenommener Materialsteifigkeit und wurden nicht gemessen.',
  'compliant.estimate':
    'Schätzung je Arm: Wurzeldehnung {strain} % bei vollem Federweg, Kraft etwa {force} N bei der Vorspannung (nicht gemessen).',
  'field.method.rubber': 'Gummi-Entkopplungsstifte',
  'field.method.clips': 'Gedruckte Clips (nur Lüfter zwischen den Magneten)',
  'field.fanMounting.rubberHoleDiameterMm': 'Lochdurchmesser für Gummistifte',
  'field.fanMounting.rubberNeckLengthMm': 'Halslänge der Gummistifte',
  'field.fanMounting.clipArmThicknessMm': 'Dicke des Clipsarms',
  'field.fanMounting.clipArmLengthMm': 'Länge des Clipsarms',
  'field.fanMounting.clipLipDepthMm': 'Tiefe der Clipslippe',
  'field.fanMounting.clipTravelMm': 'Federweg des Clips',
  'field.connectors.enabled': 'Module mit Schwalbenschwanz-Verbindern verbinden',
  'field.connectors.clearancePerSideMm': 'Verbinderspiel (je Seite)',
  'field.connectors.thermalGapMm': 'Zusätzliche Aufnahmetiefe für Wärmeausdehnung',
  'field.connectors.tabLengthMm': 'Zapfenlänge',
  'field.connectors.tabRootWidthMm': 'Zapfenbreite am Fuß',
  'field.connectors.tabTipWidthMm': 'Zapfenbreite an der Spitze',
  'field.cable.mode': 'Kabelführung',
  'field.cable.mode.none': 'Keine',
  'field.cable.mode.tie-points': 'Kabelbinderpunkte',
  'field.cable.mode.guide': 'Offene Kabelführung (filamentsparende Schienen mit Haltelippen)',
  'field.cable.side': 'Kabelseite',
  'field.cable.side.plusY': 'Plus-Y-Seite',
  'field.cable.side.minusY': 'Minus-Y-Seite',
  'field.cable.cableWidthMm': 'Kabelbreite',
  'field.cable.guideHeightMm': 'Höhe der Führungsschienen',
  'field.accessories.sensorHolder': 'Halter für Temperaturfühler (separates Teil)',
  'field.accessories.sensorDiameterMm': 'Fühlerdurchmesser',
  'field.screwHeadDiameterMm': 'Schraubenkopfdurchmesser',
  'field.screwShankDiameterMm': 'Schraubengewindedurchmesser',
  'field.screwLengthMm': 'Schraubenlänge (inklusive Kopf)',
  'field.screwHoleClearanceMm': 'Spiel des Schraubenlochs (Durchmesser)',
  'field.cornerRadiusMm': 'Radius der Außenecken',
  'field.edgeChamferMm': 'Fase an der Unterkante',
  'screw.summary':
    'Senkkopfschraube: {head} mm Kopf, {len} mm lang; reicht etwa {engage} mm in den Lüfter.',
  'field.section.press': 'Klemm-Federarme',
  'field.section.rubber': 'Gummistifte',
  'field.section.clips': 'Gedruckte Clips',
  'summary.placement': 'Lüfterposition',
  'summary.placement.under-plate': 'unter der Platte',
  'summary.placement.inline': 'zwischen den Magneten',
  'summary.heightHint': 'Höhenhinweis',
  'summary.heightFits': 'passt: Baugruppe {assembly} mm von {available} mm verfügbar',
  'summary.heightSticksOut':
    'ragt etwa {amount} mm heraus (Baugruppe {assembly} mm, verfügbar {available} mm)',
  'summary.sites': 'Befestigungspositionen',
  'summary.springArms': 'Federarme',
  'summary.futureOpenings': 'Vorbereitete Lüfterpositionen',
  'summary.gaps': 'Abstand zwischen Lüftern (kleinster / größter)',
  'viewer.show.obstructions': 'Hindernisse (nicht exportiert)',
  'viewer.section': 'Schnittansicht (Schnitt in halber Tiefe)',
  'downloads.part.plug': 'Blindstopfen',
  'downloads.part.accessory': 'Zubehör',
  'diag.input.missingField': 'Dieses Feld ist erforderlich.',
  'diag.input.listTooLong': 'Zu viele Einträge (höchstens {max}).',
  'diag.input.notAList': 'Eine Liste wurde erwartet.',
  'diag.fan.holeOutsidePlate':
    'Die Befestigungslöcher eines {fan}-mm-Lüfters ließen zu wenig Plattenmaterial am Modulrand. Vergrößern Sie die Öffnungstiefe, verkleinern Sie den Schraubenkopf oder wählen Sie einen kleineren Lüfter.',
  'diag.fan.holeHitsOpening':
    'Die Schraubenköpfe (oder Gummisitze) eines {fan}-mm-Lüfters würden in die Luftöffnung ragen.',
  'diag.fan.customInvalid':
    'Der eigene Lüfter mit {fan} mm ist nicht plausibel: Lochabstand und Luftöffnung müssen kleiner als die Rahmengröße sein.',
  'diag.screw.plateTooThin':
    'Die Platte ({plate} mm) ist für die Senkung zu dünn. Sie braucht mindestens {needed} mm, oder verwenden Sie einen kleineren Schraubenkopf.',
  'diag.screw.engagementLow':
    'Die Schraube reicht nur etwa {engagement} mm in den Lüfter. Eine längere Schraube oder eine dünnere Platte gibt mehr Halt.',
  'diag.screw.tooLongForFan':
    'Die Schraube ist länger als die Lüfterdicke: Die Spitze käme aus dem Lüfter heraus.',
  'diag.screw.thinnerThanFanHole':
    'Das Schraubengewinde ({screw} mm) ist viel dünner als das Lüfterloch ({hole} mm). Selbstschneidende Schrauben greifen eventuell nicht; prüfen Sie es an Ihrem Lüfter.',
  'diag.magnet.diameterTooLargeForPrintHeight':
    'Dieser Magnetdurchmesser macht den Dom höher, als Ihr Drucker erlaubt. Maximaler Durchmesser: {max} mm.',
  'diag.magnet.upNeedsHeight':
    'Magnete nach oben brauchen die verfügbare Einbauhöhe: Sie legt die Deckenebene fest, an der sie haften. Geben Sie sie ein oder wählen Sie eine andere Befestigung.',
  'diag.magnet.upColumnTooLow':
    'Die Säulen für Magnete nach oben wären für Tasche, Abdeckung und Rückwand zu niedrig. Die Deckenebene müsste mindestens {needed} mm über dem tiefsten Punkt liegen; sie liegt bei {available} mm.',
  'diag.magnet.upNoRoomInDepth':
    'Die Säulen für Magnete nach oben passen in dieser Modultiefe nicht neben die Mittellinien-Elemente (Verbinder, Clips).',
  'diag.magnet.overrideReducesSupport':
    'Weniger Magnetpositionen als die automatische Anordnung verringern die Halterung jedes Moduls. Prüfen Sie die Haltekraft.',
  'diag.spring.travelBelowPreload':
    'Der Federweg muss mindestens so groß wie die Vorspannung sein, sonst können die Arme nicht genug auslenken.',
  'diag.spring.strainHigh':
    'Die Federarme werden eventuell zu stark gedehnt ({strain} % bei vollem Federweg, Richtwert {limit} %). Verwenden Sie längere oder dünnere Arme oder weniger Federweg.',
  'diag.spring.estimateOnly':
    'Federkraft und Dehnung sind Schätzungen nach der Balkentheorie mit angenommener Materialsteifigkeit. Prüfen Sie mit dem Feder-Kalibrierdruck.',
  'diag.clip.needsInline':
    'Gedruckte Clips brauchen die Lüfter zwischen den Magneten (auf der Platte). Ändern Sie die Lüfterposition oder die Befestigungsart.',
  'diag.clip.strainHigh':
    'Die Clipsarme werden beim Einrasten eventuell zu stark gedehnt ({strain} %, Richtwert {limit} %). Verwenden Sie längere oder dünnere Arme oder eine kleinere Lippe.',
  'diag.clip.zoneTooNarrow':
    'Der Clipsarm samt Federweg passt nicht in die Abstandszone neben dem Lüfter.',
  'diag.clip.armTooLong': 'Der Clipsarm ist für die Modultiefe zu lang.',
  'diag.connector.notDovetail':
    'Ein Schwalbenschwanz-Zapfen muss an der Spitze breiter als am Fuß sein.',
  'diag.connector.noRoomInDepth': 'Der Schwalbenschwanz-Zapfen ist für die Modultiefe zu breit.',
  'diag.cable.noRoom':
    'Die Kabelführung passt nicht zwischen die Befestigungselemente und den Modulrand. Verwenden Sie eine geringere Kabelbreite oder eine tiefere Heizkörperöffnung.',
  'diag.layout.spacingTooSmall':
    'Der Abstand zwischen den Lüftern muss mindestens {min} mm betragen, damit jedes Modulende seine Befestigungspositionen tragen kann.',
  'diag.layout.obstructionConflict':
    'Keine Lüfteranordnung umgeht die Hindernisse. Verschieben oder verkleinern Sie ein Hindernis, verwenden Sie weniger oder kleinere Lüfter.',
  'diag.layout.noSiteFits':
    'Ein Modul hat keine Abstandszone, die für eine Befestigungsposition breit genug ist. Verwenden Sie weniger Lüfter, einen kleineren Magneten oder einen kürzeren Federarm.',
  'diag.layout.tooManyModules':
    'Es würden mehr als {max} Module benötigt. Verwenden Sie ein größeres Druckvolumen oder eine geringere Abdeckung.',
  'diag.layout.noRoom': 'Für die gewählten Einstellungen bleibt keine Lüfterposition übrig.',
  'diag.obstruction.hitsMountingSite':
    'Ein Hindernis schneidet in den Magnet- oder Federbereich von {feature}. Schneiden Sie nicht durch Befestigungspositionen; verschieben Sie das Hindernis oder die Positionen.',
  'diag.height.sticksOut':
    'Höhenhinweis: Die Baugruppe ist {assembly} mm hoch, verfügbar sind aber nur {available} mm. Sie ragt wahrscheinlich etwa {amount} mm oben oder unten aus dem Heizkörper heraus.',
  'field.method.screws': 'Senkkopf-Lüfterschrauben (von der Halterung in den Lüfter eingedreht)',
  'field.heightClearanceMm.hint':
    'Vertikaler Freiraum, der für das Einsetzen von der Einbauhöhe abgezogen wird (nur wirksam, wenn die Höhe bekannt ist).',
  'field.automatic': 'automatisch',
  'clip.estimate': 'Geschätzte Dehnung beim Einrasten: {strain} % (Balkentheorie, nicht gemessen).',
  'summary.fansFuture': 'Vorbereitete Positionen',
  'diag.layout.noModuleCut':
    'Die Lüfter lassen sich nicht in Module aufteilen, die auf Ihren Drucker passen: Ein Plattenabschnitt zwischen möglichen Schnittstellen ist länger als {limit} mm. Verwenden Sie ein größeres Druckbett, weniger Lüfter oder einen anderen Abstand.',
  'diagram.place.title': 'Lüfterposition: unter der Platte oder zwischen den Magneten',
  'diagram.place.desc':
    'Zwei Seitenansichten entlang des Heizkörpers. Links: Der Lüfter hängt unter der Platte, der Magnetdom ragt darüber, Lüfter- und Domhöhe addieren sich. Rechts: Der Lüfter steht auf der Platte zwischen den Magnetdomen, sodass nur das Höhere von beiden die Höhe bestimmt.',
  'diagram.place.under': 'Unter der Platte',
  'diagram.place.inline': 'Zwischen den Magneten',
  'diagram.place.plate': 'Platte',
  'diagram.place.boss': 'Magnetdom',
  'diagram.place.fan': 'Lüfter',
  'diagram.place.total': 'Gesamthöhe',
  'diagram.arm.title': 'Klemm-Federarm (Draufsicht)',
  'diagram.arm.desc':
    'Eine dünne Wand biegt sich in der Ebene der gedruckten Schichten. Sie ist nur am Wurzelpfosten mit der Platte verbunden, durch ein Fenster freigeschnitten und trägt ein Kontaktpad, das um die Vorspannung über die Heizkörperwand hinausragt. Hinter dem Arm lässt das Fenster Platz für den Federweg.',
  'diagram.arm.wall': 'Heizkörperwand',
  'diagram.arm.post': 'Wurzelpfosten (Rundung)',
  'diagram.arm.beam': 'Federarm',
  'diagram.arm.pad': 'Kontaktpad',
  'diagram.arm.preload': 'Vorspannung',
  'diagram.arm.travel': 'Federweg (Fenster)',
  'diagram.arm.plate': 'Platte',
  'diagram.dove.title': 'Schwalbenschwanz-Modulverbinder (Draufsicht)',
  'diagram.dove.desc':
    'Das rechte Ende eines Moduls trägt einen Zapfen, der zur Spitze hin breiter wird. Das nächste Modul hat eine passende Aufnahme mit Spiel auf jeder Seite und zusätzlicher Tiefe entlang des Heizkörpers für die Wärmeausdehnung. Die Module werden durch Aufsetzen von oben verbunden.',
  'diagram.dove.tab': 'Zapfen',
  'diagram.dove.socket': 'Aufnahme',
  'diagram.dove.clearance': 'Spiel',
  'diagram.dove.gap': 'Dehnungsspalt',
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
  'bom.fansFuture':
    '{count} weitere Lüfterposition(en) sind vorbereitet (Öffnung und Löcher) für Lüfter, die Sie später ergänzen.',
  'bom.screws':
    '{count}× Senkkopf-Lüfterschraube, Kopfdurchmesser {head} mm, Gewindedurchmesser ca. {shank} mm, Gesamtlänge {len} mm inkl. Kopf (von der Halterung in den Lüfter eingedreht; ca. {engage} mm reichen in den Lüfter)',
  'bom.rubberPins':
    '{count}× Gummi-Lüfterbefestigungsstift (Aufnahmeloch {hole} mm, Halslänge {neck} mm) – auf Ihre Stifte abstimmen; es wird keine universelle Kompatibilität behauptet',
  'bom.clipsNote':
    'Die Lüfter werden von gedruckten Clips gehalten; es werden keine Lüfterschrauben benötigt.',
  'bom.siliconePads':
    '{count}× Gummi- oder Silikon-Kontaktpad für die Aussparungen der Federarme (optional, schont den Lack, erhöht die Reibung)',
  'bom.cableTies': 'Kabelbinder (ca. 2,5 mm breit) für die Binderpunkte',
  'bom.sensorProbe':
    'Temperaturfühler mit {d} mm Durchmesser für den Fühlerhalter (nicht enthalten)',
  'bom.springs':
    '{count} nachgiebige(r) Federarm(e) sind Teil der gedruckten Module (keine Zusatzteile).',
  'bom.adhesive':
    'Für Ihren Kunststoff geeigneter Kleber (z. B. Cyanacrylat) für die Abdeckscheiben',
  'bom.printedPart': '{count}× {file}',
  'bom.volume': 'Volumen des Vollkörpermodells aller gedruckten Teile: {volume} cm³',
  'bom.mass': 'Ungefähre Vollmasse bei {density} g/cm³: {mass} g',
  'bom.noCoverNote':
    'Die Abdeckscheiben sind eigene Teile und oben mit ihrer Stückzahl aufgeführt.',

  'instr.title': 'Montageanleitung',
  'instr.intro':
    'Diese Anleitung passt zu Ihrer Konfiguration: {fans} × {size}-mm-Lüfter, {modules} Modul(e), Befestigung: {mounting}.',
  'instr.mount.magnet-side': 'seitliche Magnete ({count} × {d} × {t} mm)',
  'instr.mount.magnet-up': 'Magnete nach oben ({count} × {d} × {t} mm)',
  'instr.mount.magnet-side-up': 'seitliche Magnete und Magnete nach oben ({count} × {d} × {t} mm)',
  'instr.mount.press-fit': 'nachgiebige Klemmbefestigung (Federarme, ohne Magnete)',
  'instr.mount.magnet-side-press-fit': 'seitliche Magnete ({count} × {d} × {t} mm) plus Federarme',
  'instr.step.calibration.title': 'Zuerst die Kalibrierteile drucken',
  'instr.step.calibration.text':
    'Drucken Sie die Dateien im Ordner calibration. Sie verwenden exakt Ihre Einstellungen. Die Varianten sind mit 1 bis 5 Punkten markiert (Federvarianten mit 1 bis 3). Prüfen Sie, welche Variante passt: Der Magnet gleitet ohne Kraft in seine Tasche, kann aber nicht herausfallen; die Abdeckscheibe liegt bündig in ihrer Aussparung; die Lüfterschraube (oder der Gummistift) passt in ihr Loch; die Federarme federn weich ein und zurück; der Verbinder-Zapfen gleitet in die Aufnahme; und das Passstück passt in die Heizkörperöffnung. Passt eine andere Variante besser, ändern Sie das Spiel in den erweiterten Einstellungen und erzeugen Sie neu. Ein guter Sitz bestätigt nur die Maße; er belegt weder Haltekraft noch Langzeitsicherheit oder Hitzebeständigkeit.',
  'instr.step.print.title': 'Module und Kleinteile drucken',
  'instr.step.print.text':
    'Drucken Sie jedes Teil wie exportiert (Platte flach auf dem Druckbett). Die Stückzahlen stehen in der Stückliste. Düsendurchmesser in Ihren Einstellungen: {nozzle} mm. Stützmaterial ist nicht vorgesehen; waagerechte Magnettaschen haben ein 45°-Tropfendach und die Lippen der Kabelführung eine 45°-Unterseite. Verwenden Sie ein für die Heizkörpertemperatur geeignetes Material: PLA wird in der Nähe einer Wärmequelle nicht empfohlen; PETG oder ASA können je nach tatsächlicher Temperatur und Belastung geeignet sein. Federarme und Clips biegen sich entlang der gedruckten Schichten; drucken Sie sie nicht in anderer Ausrichtung. Prüfen Sie die Oberflächentemperatur Ihres Heizkörpers.',
  'instr.step.print.noTeardrop':
    'Tropfendächer sind in Ihren Einstellungen ausgeschaltet. Die waagerechten Magnettaschen brauchen dann Stützmaterial oder Brücken, die Ihr Drucker beherrschen muss.',
  'instr.step.magnets.title': 'Magnete einsetzen',
  'instr.step.magnets.text':
    'Setzen Sie je einen Magneten von der Heizkörperseite in jede Tasche. Halten Sie alle Magnete einer Seite gleich ausgerichtet und gehen Sie vorsichtig damit um: Neodym-Magnete können Haut einklemmen und splittern. Halten Sie sie von Elektronik und Herzschrittmachern fern.',
  'instr.step.covers.title': 'Abdeckscheiben einkleben',
  'instr.step.covers.text':
    'Tragen Sie etwas Kleber auf die gedruckte Auflage rund um den Magneten auf (Kunststoff auf Kunststoff, nicht auf den Magneten) und drücken Sie die Abdeckscheibe so in die Aussparung, dass sie bündig abschließt. Lassen Sie den Kleber vollständig aushärten. Die Abdeckung hält den Magneten unverlierbar.',
  'instr.step.fans.title': 'Lüfter montieren',
  'instr.step.fans.screwsUnder':
    'Halten Sie jeden Lüfter direkt unter die Platte, den Luftstrompfeil in Richtung Platte (Luftstrom nach +Z). Drehen Sie die vier Senkkopfschrauben ({head} mm Kopf, {len} mm lang) von der Plattenoberseite durch die Löcher in die Befestigungslöcher des Lüfters. Die Köpfe schließen bündig in den Senkungen ab; nicht überdrehen. Führen Sie das Kabel auf der gewünschten Seite heraus.',
  'instr.step.fans.screwsInline':
    'Setzen Sie jeden Lüfter oben auf die Platte, zwischen die Magnetdome, den Luftstrompfeil von der Platte weg (Luftstrom nach +Z). Drehen Sie die vier Senkkopfschrauben ({head} mm Kopf, {len} mm lang) von der UNTERSEITE der Platte (die Seite, die auf dem Druckbett lag) nach oben in die Befestigungslöcher des Lüfters. Die Köpfe schließen bündig in den Senkungen ab; nicht überdrehen.',
  'instr.step.fans.rubber':
    'Stecken Sie Gummi-Befestigungsstifte durch die Löcher des Lüfters und ziehen Sie sie in die Plattenlöcher, bis der Hals sitzt. Die Maße handelsüblicher Stifte unterscheiden sich; testen Sie zuerst einen Stift.',
  'instr.step.fans.clips':
    'Drücken Sie jeden Lüfter senkrecht zwischen die Clipsarme auf die Platte, bis die Lippen über den Rahmen einrasten. Zum Lösen ziehen Sie die beiden Arme nacheinander nach außen.',
  'instr.step.install.title': 'Im Heizkörper montieren',
  'instr.install.order':
    'Setzen Sie die Module von links nach rechts ein, wie in der 3D-Vorschau gezeigt.',
  'instr.install.connectors':
    'Verbinden Sie benachbarte Module, indem Sie jeden Schwalbenschwanz-Zapfen senkrecht in die Aufnahme des nächsten Moduls absenken; die Aufnahme lässt entlang des Heizkörpers etwas Spiel für die Wärmeausdehnung.',
  'instr.install.noConnectors':
    'Die Module sind nicht miteinander verbunden; jedes Modul hält sich selbst.',
  'instr.install.magnetSide':
    'Seitliche Magnete halten an den Heizkörperwänden auf Scherung: Die Gewichtskraft trägt die Reibung.',
  'instr.install.magnetUp':
    'Magnete nach oben brauchen eine Stahlfläche über dem Modul (die Deckenebene in Ihrer angegebenen Höhe). Prüfen Sie, dass sie existiert und eben ist.',
  'instr.install.press':
    'Klemm-Federarme werden mit geringer Kraft eingedrückt und klemmen das Modul zwischen den Wänden. Geschätzte Einsetzkraft je Arm bei der Vorspannungs-Auslenkung: etwa {force} N (Balkentheorie, angenommene Materialsteifigkeit; nicht gemessen).',
  'instr.install.cable':
    'Drücken Sie die Lüfterkabel unter die Lippen der Kabelführung oder befestigen Sie sie mit Kabelbindern an den Binderpunkten.',
  'instr.install.height':
    'Ihre Baugruppe ist etwa {amount} mm höher als die eingegebene verfügbare Höhe und ragt daher wahrscheinlich oben oder unten aus dem Heizkörper heraus.',
  'instr.install.future':
    'Leere Lüfterpositionen werden mit den gedruckten Blindstopfen verschlossen, bis Sie einen Lüfter ergänzen.',
  'instr.step.test.title': 'Vor dem Vertrauen testen',
  'instr.step.test.text':
    'Prüfen Sie bei ausgeschalteten Lüftern von Hand, dass jedes Modul fest sitzt und weder rutschen noch fallen kann, auch bei warmem Heizkörper. Die Haltekraft hängt von Abdeckscheibe, Lack, Stahlgeometrie und Temperatur bzw. von den Federarmen und dem Wandabstand ab und kann hier nicht berechnet werden. Erwägen Sie eine zusätzliche Sicherung. Lassen Sie keinen Lüfter unbeaufsichtigt laufen, bevor Sie den Einbau geprüft haben.',
  'instr.step.safety.title': 'Sicherheitshinweis',
  'instr.step.safety.text':
    'Dieser Generator zertifiziert kein sicherheitsgeprüftes Produkt. Sie sind selbst dafür verantwortlich, Materialeignung, Temperatur und Befestigung für Ihre Installation zu prüfen.',
  'readme.text':
    'Paket des Heizkörper-Lüfter-Generators\n\nstl/            druckbare Teile (STL, Einheit: Millimeter)\ncalibration/    kleine Testdrucke (optional, zuerst drucken)\nconfiguration.json   verwendete Einstellungen (in der Web-App wieder importierbar)\nbill-of-materials.txt   was zu kaufen und zu drucken ist\nassembly-instructions.html   im Browser öffnen\n\nSTL-Dateien enthalten keine Einheit; alle Koordinaten sind Millimeter.\nDie Konstruktion ist experimentell und nicht durch physische Tests validiert.\n',
};
