/**
 * English messages (source language). The German file must provide exactly the same keys
 * (enforced by the type `Messages` and by tests/unit/i18n.test.ts).
 * Interpolation: {name}. Diagnostics use keys `diag.<code>`.
 */
export const en = {
  'app.title': 'Radiator Fan Generator',
  'app.subtitle': 'Generate 3D-printable fan mounts for panel radiators',
  'app.experimental':
    'Experimental: the mechanical design is not yet validated by physical tests. Print the calibration parts first and test holding force before relying on the result. This tool does not certify a safety-rated product.',
  'app.skipToContent': 'Skip to configuration',
  'app.language': 'Language',

  'actions.reset': 'Reset to defaults',
  'actions.exportJson': 'Export settings (JSON)',
  'actions.importJson': 'Import settings (JSON)',
  'actions.copyLink': 'Copy share link',
  'actions.linkCopied': 'Link copied',
  'actions.linkCopyFailed': 'Could not copy automatically. The link is in the address bar.',
  'actions.clearStored': 'Delete locally stored settings',
  'actions.clearedStored': 'Locally stored settings were deleted.',
  'actions.imported': 'Settings imported.',
  'actions.importFailed': 'The file could not be imported:',
  'actions.apply': 'Apply',

  'section.radiator': '1. Radiator dimensions',
  'section.fans': '2. Fans',
  'section.attachment': '3. Radiator attachment',
  'section.fanMounting': '4. Fan attachment',
  'section.printer': '5. 3D printer',
  'section.advanced': '6. Advanced settings',
  'section.preview': 'Preview',
  'section.summary': 'Assembly summary',
  'section.downloads': 'Download',
  'section.compat': 'Fan compatibility',
  'section.notices': 'Notes and warnings',

  'field.openingDepthMm': 'Opening depth',
  'field.openingDepthMm.hint':
    'Clear distance between the two radiator walls at the NARROWEST point of the insertion path (Y).',
  'field.coverageWidthMm': 'Coverage width',
  'field.coverageWidthMm.hint': 'Length of the radiator section to be covered (X).',
  'field.availableHeightMm': 'Available installation height',
  'field.availableHeightMm.hint':
    'Free vertical space inside the radiator, from the lowest to the highest usable point (Z).',
  'field.installClearancePerSideMm': 'Side clearance (per side)',
  'field.installClearancePerSideMm.hint':
    'Gap between each module side face and the radiator wall. Smaller gaps keep magnets closer to the metal.',
  'field.heightClearanceMm': 'Height reserve (total)',
  'field.heightClearanceMm.hint': 'Vertical space kept free of the available height for insertion.',
  'field.fanSizeMm': 'Fan size',
  'field.fanThicknessMm': 'Fan thickness',
  'field.fanThicknessMm.hint': 'Frame thickness of your fan; 25 mm is common.',
  'field.populationMode': 'Number of fans',
  'field.population.max': 'Maximum (fit as many as possible)',
  'field.population.count': 'Custom number (distributed evenly)',
  'field.fanCount': 'Fan count',
  'field.method': 'Method',
  'field.method.magnet-side': 'Side-facing magnets (hold against the radiator walls)',
  'field.method.screws': 'Fan screws (self-tapping, from the fan side)',
  'field.magnetDiameterMm': 'Magnet diameter',
  'field.magnetThicknessMm': 'Magnet thickness',
  'field.magnetDiameterMm.hint': 'Ordinary disc magnet. Maximum for this setup: {max} mm.',
  'field.magnetThicknessMm.hint': 'Maximum for this setup: {max} mm.',
  'field.buildPlateXMm': 'Build plate X',
  'field.buildPlateYMm': 'Build plate Y',
  'field.maxPrintHeightZMm': 'Maximum print height Z',
  'field.marginPerSideMm': 'Safety margin (per side)',
  'field.nozzleDiameterMm': 'Nozzle diameter',
  'field.plateThicknessMm': 'Plate thickness',
  'field.wallThicknessMm': 'Wall thickness',
  'field.fanClearancePerSideMm': 'Fan clearance (per side)',
  'field.magnetPocketDiametralClearanceMm': 'Magnet pocket clearance (diametral)',
  'field.magnetPocketAxialClearanceMm': 'Magnet pocket clearance (axial)',
  'field.coverThicknessMm': 'Cover disc thickness',
  'field.coverDiametralClearanceMm': 'Cover disc clearance (diametral)',
  'field.bondingSurfaceWidthMm': 'Bonding ledge width (radial)',
  'field.minBackingThicknessMm': 'Minimum backing thickness',
  'field.screwPilotDiameterMm': 'Screw pilot hole diameter',
  'field.screwPadHeightMm': 'Screw boss height',
  'field.screwTopSkinMm': 'Closed skin above pilot hole',
  'field.teardropPockets': 'Teardrop roofs on horizontal pockets (support-free)',
  'field.advanced.note':
    'All values below are provisional design values, not experimentally validated. Change them only for calibration.',
  'unit.mm': 'mm',
  'field.invalidNumber': 'Enter a number, e.g. 12.5 or 12,5.',

  'compat.fits': 'fits, up to {max} fans',
  'compat.fitsRecommended': 'fits, up to {max} fans (recommended: largest compatible)',
  'compat.noFit': 'does not fit',
  'compat.none': 'No catalog fan fits this configuration. See the explanations above.',
  'compat.sizeLabel': '{size} mm',

  'summary.fanCount': 'Fans installed',
  'summary.maxFans': 'Maximum for this fan size',
  'summary.modules': 'Printed modules',
  'summary.uniqueParts': 'Unique printed parts',
  'summary.maxPartSize': 'Largest printed part (X × Y × Z)',
  'summary.assemblyHeight': 'Assembly height (fan + module)',
  'summary.availableHeight': 'Available height after reserve',
  'summary.magnetsTotal': 'Magnets required',
  'summary.coversTotal': 'Cover discs required',
  'summary.magnetLimits': 'Magnet limits for this setup',
  'summary.magnetLimitsValue': 'diameter ≤ {d} mm, thickness ≤ {t} mm',
  'summary.volume': 'Solid model volume (all parts)',
  'summary.mass': 'Approx. solid mass (1.27 g/cm³, PETG-like)',
  'summary.massNote':
    'Solid-model figure only. Real filament use depends on slicer settings (walls, infill).',
  'summary.pitch': 'Fan pitch (centre to centre)',
  'summary.zone': 'Spacer zone width',
  'summary.generation': 'Generated in {ms} ms',
  'summary.noResult': 'No valid result yet.',
  'summary.textFallbackTitle': 'Text summary (3D preview unavailable)',
  'summary.selectedModule': 'Selected module',
  'summary.moduleInfo':
    'Module {index}: {fans} fan(s), length {length} mm, {magnets} magnet site(s)',

  'status.generating': 'Generating geometry…',
  'status.generatingStage.loading-kernel': 'Loading geometry kernel…',
  'status.generatingStage.solving': 'Solving layout…',
  'status.generatingStage.generating': 'Generating solids…',
  'status.generatingStage.validating': 'Validating meshes…',
  'status.stale':
    'Preview is outdated: the settings changed. Downloads are disabled until the new geometry is ready.',
  'status.invalid':
    'The current settings are invalid. The last valid preview is shown dimmed. Downloads are disabled.',
  'status.ready': 'Geometry is up to date and validated.',
  'status.workerCrashed':
    'The geometry worker stopped unexpectedly and was restarted. Change a value to retry.',

  'viewer.label': 'Interactive 3D preview of the generated assembly',
  'viewer.unavailable':
    '3D preview is unavailable in this browser: {reason}. All settings and downloads still work.',
  'viewer.contextLost': 'The graphics context was lost. The browser may restore it automatically.',
  'viewer.fit': 'Fit to model',
  'viewer.reset': 'Reset camera',
  'viewer.view.iso': 'Isometric',
  'viewer.view.top': 'Top',
  'viewer.view.front': 'Front',
  'viewer.view.side': 'Side',
  'viewer.projection': 'Projection',
  'viewer.perspective': 'Perspective',
  'viewer.orthographic': 'Orthographic',
  'viewer.show.modules': 'Printed modules',
  'viewer.show.fans': 'Reference: fans (not exported)',
  'viewer.show.magnets': 'Reference: magnets and cover discs',
  'viewer.show.radiator': 'Reference: radiator walls (not exported)',
  'viewer.explode': 'Exploded view',
  'viewer.legend':
    'Axes: X red (along radiator), Y green (depth), Z blue (up). Click a module to select it.',

  'downloads.zip': 'Download complete package (ZIP)',
  'downloads.stl': 'Download STL',
  'downloads.quantity': '×{count}',
  'downloads.disabled': 'Downloads are disabled: {reason}',
  'downloads.reason.stale': 'the geometry is outdated',
  'downloads.reason.invalid': 'the configuration is invalid',
  'downloads.reason.generating': 'geometry is being generated',
  'downloads.reason.noResult': 'there is no valid geometry yet',
  'downloads.reason.exportInvalid': 'a generated mesh failed validation',
  'downloads.unitsNote': 'STL files carry no units. All coordinates are millimetres.',
  'downloads.part.module': 'Module',
  'downloads.part.calibration': 'Calibration part',
  'downloads.part.cover': 'Magnet cover disc',
  'downloads.zipFailed': 'Could not create the ZIP package.',

  'notice.material':
    'Material: PLA is not recommended for installations near a heat source. PETG or ASA may be suitable depending on the actual surface temperature and load; plastics creep under sustained load below their glass transition temperature. Check the temperature of your radiator and your filament datasheet.',
  'notice.magnets':
    'Magnets: holding force cannot be calculated from magnet size alone. The cover disc, paint, steel geometry and temperature reduce it; side-facing magnets are loaded in shear. Neodymium magnets lose strength irreversibly above their rated temperature. Always test the holding force on your radiator and consider a secondary retention.',
  'notice.calibration':
    'Print the calibration parts first. A fitting calibration print confirms dimensions only; it does not prove long-term safety or thermal stability.',
  'notice.fanVariation':
    'Fan dimensions vary between manufacturers. Verify hole spacing and diameter of your fan with calipers.',
  'notice.passiveAirflow':
    'Fan modules partly restrict passive convection when the fans are off; they reduce airflow bypass when running. No airflow or heating efficiency is calculated.',

  'diag.severity.error': 'Error',
  'diag.severity.warning': 'Warning',
  'diag.severity.info': 'Note',
  'diag.input.notANumber': 'Must be a number.',
  'diag.input.notAnInteger': 'Must be a whole number.',
  'diag.input.outOfRange': 'Must be between {min} and {max} (got {value}).',
  'diag.input.notABoolean': 'Must be true or false.',
  'diag.input.unsupportedOption': 'Unsupported option. Allowed: {allowed}.',
  'diag.input.unsupportedFanSize': 'Unsupported fan size. Available: {allowed} mm.',
  'diag.input.notAnObject': 'Expected an object.',
  'diag.input.badSchemaVersion': 'Missing or invalid schemaVersion.',
  'diag.input.newerSchema':
    'This file uses schema version {found}, but this version of the app supports up to {supported}.',
  'diag.input.noMigrationPath': 'No migration path from schema version {from}.',
  'diag.input.tooLarge': 'The file is too large to be a valid configuration.',
  'diag.input.invalidJson': 'The file is not valid JSON.',
  'diag.input.missingUsingDefault': 'Not set, using the default value.',
  'diag.input.groupMissingUsingDefaults': 'Section not set, using default values.',
  'diag.input.unknownFieldIgnored': 'Unknown field was ignored.',
  'diag.fan.depthTooSmall':
    'A {fan} mm fan needs {required} mm of module depth, but only {available} mm are available. Increase the opening depth or choose a smaller fan.',
  'diag.fan.heightTooSmall':
    'Fan plus module need {required} mm of height, but only {available} mm are available (after the height reserve). Choose a thinner fan or a smaller magnet, or increase the available height.',
  'diag.fan.screwPadOutsidePlate':
    'The screw bosses of a {fan} mm fan would stick out of the plate. Reduce the wall thickness or the pilot hole diameter.',
  'diag.fan.screwPadHitsOpening':
    'The screw bosses of a {fan} mm fan would intersect the airflow opening.',
  'diag.fan.noRoomAlongCoverage':
    'A {fan} mm fan with its spacer zones needs {required} mm along the radiator, but the coverage width is {available} mm. Increase the coverage width or use a smaller magnet or fan.',
  'diag.fan.suggestAlternative': 'A compatible alternative is the {suggested} mm fan.',
  'diag.print.depthExceedsBuildPlate':
    'The module depth of {required} mm does not fit the usable build plate width of {available} mm.',
  'diag.print.pitchExceedsBuildPlate':
    'One {fan} mm fan section needs {required} mm along the radiator, but the usable build plate length is {available} mm.',
  'diag.print.heightExceedsBuildVolume':
    'The module is {required} mm tall but the printer allows {available} mm.',
  'diag.magnet.thicknessTooLarge':
    'This magnet is too thick for the module depth. Maximum thickness: {max} mm.',
  'diag.magnet.diameterTooLargeForHeight':
    'This magnet diameter does not fit the available height. Maximum diameter: {max} mm. A thinner fan or more height allows larger magnets.',
  'diag.magnet.diameterTooLargeForZone':
    'This magnet diameter does not fit the spacer zone between fans. Maximum diameter: {max} mm. Fewer fans leave wider zones.',
  'diag.layout.countExceedsMax':
    'You requested {requested} fans, but at most {max} fit with this magnet size and print volume.',
  'diag.layout.failed': 'No valid layout could be found for these settings.',
  'diag.geometry.notGenerated': 'No geometry was generated because the configuration is not valid.',
  'diag.geometry.kernelFailure':
    'The geometry kernel failed. Try different values or reload the page.',
  'diag.export.invalidMesh': 'The generated mesh {feature} failed validation: {problems}',
  'diag.export.disconnectedParts': 'The part {feature} consists of {count} disconnected pieces.',
  'diag.export.exceedsBuildVolume': 'The part {feature} does not fit the usable build volume.',
  'diag.browser.noWebGL': '3D preview is unavailable.',
  'diag.export.calibrationSkipped':
    'The calibration part {feature} was skipped because it could not be generated or validated.',

  'zip.readme': 'README',

  'diagram.title': 'How to measure',
  'diagram.intro':
    'Measure the clear INSIDE space, not the outside size of the radiator. Take each value at its narrowest point along the path the modules will travel, including folded edges, brackets and pipes.',
  'diagram.cross.title': 'Cross-section looking along the radiator (X axis)',
  'diagram.cross.desc':
    'Two vertical radiator panels with a gap between them. The opening depth is the clear horizontal distance between the panels (Y). The available height is the free vertical space (Z). A module with a fan below its plate and magnets on both sides is drawn inside the gap.',
  'diagram.panel': 'Panel',
  'diagram.opening': 'Opening depth (Y)',
  'diagram.height': 'Available height (Z)',
  'diagram.narrowest': 'measure at the narrowest point',
  'diagram.fan': 'Fan',
  'diagram.plate': 'Plate',
  'diagram.magnet': 'Magnet + cover',
  'diagram.outside': 'NOT the outside depth of the radiator',
  'diagram.side.title': 'Side view along the radiator (Y axis)',
  'diagram.side.desc':
    'A long radiator with a highlighted section. The coverage width is the length of the section that the fan modules should cover.',
  'diagram.coverage': 'Coverage width (X)',
  'diagram.radiatorLength': 'Radiator',
  'diagram.pocket.title': 'Magnet pocket cross-section',
  'diagram.pocket.desc':
    'From the radiator metal inward: a small air gap, the printed cover disc, the neodymium magnet, and the structural backing. The cover disc sits in a wider recess and is glued to a printed ledge around the magnet cavity.',
  'diagram.pocket.metal': 'Radiator metal',
  'diagram.pocket.gap': 'gap',
  'diagram.pocket.cover': 'Cover disc (glued, plastic to plastic)',
  'diagram.pocket.magnet': 'Magnet',
  'diagram.pocket.backing': 'Backing',
  'diagram.pocket.ledge': 'Ledge',

  'bom.title': 'Bill of materials',
  'bom.generatedBy': 'Generated by {generator}',
  'bom.section.purchased': 'Parts to buy',
  'bom.section.printed': 'Parts to print',
  'bom.section.calibration': 'Calibration parts (print first, optional)',
  'bom.section.consumables': 'Consumables',
  'bom.section.estimates': 'Estimates',
  'bom.fans': '{count}× PC fan {size} × {size} × {thickness} mm',
  'bom.magnets': '{count}× neodymium disc magnet, diameter {d} mm × thickness {t} mm',
  'bom.screws':
    '{count}× self-tapping fan screw, thread diameter about {dia} mm, length about {len} mm (pilot hole {pilot} mm)',
  'bom.adhesive': 'Adhesive suitable for your plastic (e.g. cyanoacrylate) for the cover discs',
  'bom.printedPart': '{count}× {file}',
  'bom.volume': 'Solid model volume of all printed parts: {volume} cm³',
  'bom.mass': 'Approximate solid mass at {density} g/cm³: {mass} g',
  'bom.noCoverNote': 'The cover discs are separate parts and are listed above with their quantity.',

  'instr.title': 'Assembly instructions',
  'instr.intro':
    'These instructions match your configuration: {fans} × {size} mm fan(s), {modules} module(s), {magnets} magnet(s) of {d} × {t} mm.',
  'instr.step1.title': 'Print the calibration parts first',
  'instr.step1.text':
    'Print the files in the calibration folder. They use your exact settings. Check that the magnet slides into the matching pocket variant without force but cannot fall out sideways, that the cover disc lies flush in its recess, that your screw cuts a clean thread in the pilot hole, and that the fit slice slides into the radiator opening. Variants are marked with 1 to 5 dots. If a different variant fits better, change the clearance in the advanced settings and regenerate. A good fit confirms dimensions only; it does not prove holding force, long-term safety or heat resistance.',
  'instr.step2.title': 'Print the modules and cover discs',
  'instr.step2.text':
    'Print each part as exported (plate flat on the bed). The quantities are in the bill of materials. Nozzle diameter in your settings: {nozzle} mm. Supports are not intended; horizontal magnet pockets use a 45° teardrop roof. Use a material suited for the radiator temperature: PLA is not recommended near a heat source; PETG or ASA may be suitable depending on the actual temperature and load. Verify the surface temperature of your radiator.',
  'instr.step2.noTeardrop':
    'Teardrop roofs are switched off in your settings. The horizontal magnet pockets then need support material or bridging that your printer must handle.',
  'instr.step3.title': 'Insert the magnets',
  'instr.step3.text':
    'Insert one magnet into each pocket from the radiator-facing side. Keep all magnets of one side with the same orientation, and handle them carefully: neodymium magnets can pinch skin and chip. Keep them away from electronics and pacemakers.',
  'instr.step4.title': 'Glue the cover discs',
  'instr.step4.text':
    'Apply a little adhesive to the printed ledge around the magnet (plastic to plastic, not onto the magnet) and press the cover disc into the recess so it ends flush with the surface. Let it cure fully. The cover keeps the magnet captive.',
  'instr.step5.title': 'Mount the fans',
  'instr.step5.text':
    'Mount each fan below the plate with the airflow arrow on the fan frame pointing towards the plate (airflow towards +Z, upwards in the radiator). Drive the four self-tapping screws from the fan side into the pilot holes. Do not overtighten. Route the cable out of the module on the side you need.',
  'instr.step6.title': 'Install in the radiator',
  'instr.step6.text':
    'Insert the modules from left to right as shown in the 3D preview. In this version the modules are not connected to each other; each module holds itself with its own magnets. No cable management parts are generated.',
  'instr.step7.title': 'Test before relying on it',
  'instr.step7.text':
    'With the fans off, check by hand that every module holds firmly and cannot slide or fall, also with the radiator warm. Magnetic holding force depends on the cover disc, paint, steel geometry and temperature and cannot be calculated here. Consider a secondary retention. Never leave a fan running unattended until you have verified the installation.',
  'instr.step8.title': 'Safety notice',
  'instr.step8.text':
    'This generator does not certify a safety-rated product. You are responsible for verifying material suitability, temperature and fastening for your installation.',
  'readme.text':
    'Radiator Fan Generator package\n\nstl/            printable parts (STL, units: millimetres)\ncalibration/    small test prints (optional, print these first)\nconfiguration.json   settings used (re-import in the web app)\nbill-of-materials.txt   what to buy and print\nassembly-instructions.html   open in a browser\n\nSTL files carry no units; all coordinates are millimetres.\nThe design is experimental and not validated by physical tests.\n',
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;
