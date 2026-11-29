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
  'section.advanced': '7. Advanced settings',
  'section.optional': '6. Optional features',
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
  'field.installClearancePerSideMm': 'Side clearance (per side)',
  'field.installClearancePerSideMm.hint':
    'Gap between each module side face and the radiator wall. Smaller gaps keep magnets closer to the metal.',
  'field.heightClearanceMm': 'Height reserve (total)',
  'field.fanSizeMm': 'Fan size',
  'field.fanThicknessMm': 'Fan thickness',
  'field.fanThicknessMm.hint': 'Frame thickness of your fan; 25 mm is common.',
  'field.populationMode': 'Number of fans',
  'field.population.max': 'Maximum (fit as many as possible)',
  'field.population.count': 'Custom number (distributed evenly)',
  'field.fanCount': 'Fan count',
  'field.method': 'Method',
  'field.method.magnet-side': 'Side-facing magnets (hold against the radiator walls)',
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

  'field.availableHeightMm': 'Available installation height (optional)',
  'field.availableHeightMm.hint':
    'Free vertical space inside the radiator (Z). Only a hint: it never blocks a design. If the assembly is taller, you are warned that it will likely stick out above or below the radiator.',
  'field.heightKnown': 'I know the available height',
  'field.obstructions': 'Obstructions inside the radiator',
  'field.obstructions.hint':
    'Pipes, brackets, folded edges or fins as boxes in the assembly frame: X along the radiator, Y from the first wall, Z from the lowest point of the assembly. Fans are placed around them; elsewhere they are cut out of the plate.',
  'field.obstruction.title': 'Obstruction {index}',
  'field.obstruction.add': 'Add obstruction',
  'field.obstruction.remove': 'Remove obstruction {index}',
  'field.obstruction.xStartMm': 'Start X',
  'field.obstruction.widthMm': 'Width X',
  'field.obstruction.yStartMm': 'Start Y',
  'field.obstruction.depthMm': 'Depth Y',
  'field.obstruction.zStartMm': 'Start Z',
  'field.obstruction.heightMm': 'Height Z',
  'field.placement': 'Fan position',
  'field.placement.under-plate': 'Below the plate (screws from the top)',
  'field.placement.inline': 'Between the magnets, on the plate (lower; screws from below)',
  'field.placement.hint':
    'Between the magnets reduces the total height because the fans stand beside the magnet bosses instead of under them.',
  'field.population.spacing': 'Custom spacing between fans',
  'field.population.material-saving': 'Material saving (only the mounting sections)',
  'field.spacingMm': 'Spacing between fans (edge to edge)',
  'field.emptySlots': 'Unused fan positions',
  'field.emptySlots.none': 'Distribute the fans evenly (no empty positions)',
  'field.emptySlots.closed': 'Closed blank sections',
  'field.emptySlots.open': 'Open sections (no plate)',
  'field.emptySlots.future': 'Prepared for later fans (with blanking plugs)',
  'field.customFan.enabled': 'Use a custom fan definition',
  'field.customFan.hint':
    'Enter the dimensions of your own fan. Measure with calipers; nothing here is verified.',
  'field.customFan.sizeMm': 'Frame size',
  'field.customFan.mountingHoleSpacingMm': 'Hole spacing (centre to centre)',
  'field.customFan.mountingHoleDiameterMm': 'Hole diameter',
  'field.customFan.airflowOpeningDiameterMm': 'Airflow opening diameter in the plate',
  'field.method.magnet-up': 'Upward-facing magnets (hold against a steel surface above)',
  'field.method.magnet-side-up': 'Side- and upward-facing magnets',
  'field.method.press-fit': 'Press fit without magnets (spring arms)',
  'field.method.magnet-side-press-fit': 'Side-facing magnets plus spring arms',
  'field.attachment.upHint':
    'Upward magnets need a steel surface above the module at the available height you entered. Check that it exists.',
  'field.magnetSitesPerModuleOverride': 'Magnet sites per module (advanced)',
  'field.magnetSitesPerModuleOverride.hint':
    'Empty = automatic. Each site carries two magnets (one per side); fewer sites save magnets but reduce support.',
  'field.compliant.preloadMm': 'Spring preload (interference per side)',
  'field.compliant.travelMm': 'Spring travel',
  'field.compliant.thicknessMm': 'Spring arm thickness',
  'field.compliant.armLengthMm': 'Spring arm length',
  'field.compliant.heightMm': 'Spring arm height',
  'field.compliant.padLengthMm': 'Contact pad length',
  'field.compliant.padRecess': 'Recess for a rubber / silicone contact pad',
  'field.compliant.padRecessDepthMm': 'Pad recess depth',
  'field.compliant.note':
    'Press fit is experimental: estimated strain and force use beam theory with an assumed material stiffness and have not been measured.',
  'compliant.estimate':
    'Estimate per arm: root strain {strain} % at full travel, force about {force} N at the preload (not measured).',
  'field.method.rubber': 'Rubber vibration-isolation pins',
  'field.method.clips': 'Printed clips (fans between the magnets only)',
  'field.fanMounting.rubberHoleDiameterMm': 'Rubber pin hole diameter',
  'field.fanMounting.rubberNeckLengthMm': 'Rubber pin neck length',
  'field.fanMounting.clipArmThicknessMm': 'Clip arm thickness',
  'field.fanMounting.clipArmLengthMm': 'Clip arm length',
  'field.fanMounting.clipLipDepthMm': 'Clip lip depth',
  'field.fanMounting.clipTravelMm': 'Clip travel',
  'field.connectors.enabled': 'Join modules with dovetail connectors',
  'field.connectors.clearancePerSideMm': 'Connector clearance (per side)',
  'field.connectors.thermalGapMm': 'Extra socket depth for thermal expansion',
  'field.connectors.tabLengthMm': 'Tab length',
  'field.connectors.tabRootWidthMm': 'Tab root width',
  'field.connectors.tabTipWidthMm': 'Tab tip width',
  'field.cable.mode': 'Cable management',
  'field.cable.mode.none': 'None',
  'field.cable.mode.tie-points': 'Cable tie points',
  'field.cable.mode.guide': 'Open cable guide (filament-saving rails with retaining lips)',
  'field.cable.side': 'Cable side',
  'field.cable.side.plusY': 'Plus-Y side',
  'field.cable.side.minusY': 'Minus-Y side',
  'field.cable.cableWidthMm': 'Cable width',
  'field.cable.guideHeightMm': 'Guide rail height',
  'field.accessories.sensorHolder': 'Temperature probe holder (separate part)',
  'field.accessories.sensorDiameterMm': 'Probe diameter',
  'field.screwHeadDiameterMm': 'Screw head diameter',
  'field.screwShankDiameterMm': 'Screw thread diameter',
  'field.screwLengthMm': 'Screw length (including head)',
  'field.screwHoleClearanceMm': 'Screw hole clearance (diametral)',
  'field.cornerRadiusMm': 'Outer corner radius',
  'field.edgeChamferMm': 'Bottom edge chamfer',
  'screw.summary':
    'Countersunk screw: {head} mm head, {len} mm long; reaches about {engage} mm into the fan.',
  'field.section.press': 'Press-fit spring arms',
  'field.section.rubber': 'Rubber pins',
  'field.section.clips': 'Printed clips',
  'summary.placement': 'Fan position',
  'summary.placement.under-plate': 'below the plate',
  'summary.placement.inline': 'between the magnets',
  'summary.heightHint': 'Height hint',
  'summary.heightFits': 'fits: assembly {assembly} mm of {available} mm available',
  'summary.heightSticksOut':
    'sticks out by about {amount} mm (assembly {assembly} mm, available {available} mm)',
  'summary.sites': 'Mounting sites',
  'summary.springArms': 'Spring arms',
  'summary.futureOpenings': 'Prepared fan positions',
  'summary.gaps': 'Gap between fans (smallest / largest)',
  'viewer.show.obstructions': 'Obstructions (not exported)',
  'viewer.section': 'Cross-section (cut at mid depth)',
  'downloads.part.plug': 'Blanking plug',
  'downloads.part.accessory': 'Accessory',
  'diag.input.missingField': 'This field is required.',
  'diag.input.listTooLong': 'Too many entries (at most {max}).',
  'diag.input.notAList': 'Expected a list.',
  'diag.fan.holeOutsidePlate':
    'The mounting holes of a {fan} mm fan would leave too little plate material at the module edge. Increase the opening depth, reduce the screw head diameter or choose a smaller fan.',
  'diag.fan.holeHitsOpening':
    'The screw heads (or rubber seats) of a {fan} mm fan would run into the airflow opening.',
  'diag.fan.customInvalid':
    'The custom fan {fan} mm is not plausible: hole spacing and airflow opening must be smaller than the frame size.',
  'diag.screw.plateTooThin':
    'The plate ({plate} mm) is too thin for the countersink. It needs at least {needed} mm, or use a smaller screw head.',
  'diag.screw.engagementLow':
    'The screw reaches only about {engagement} mm into the fan. A longer screw or a thinner plate gives more grip.',
  'diag.screw.tooLongForFan':
    'The screw is longer than the fan thickness: its tip would come out of the fan.',
  'diag.screw.thinnerThanFanHole':
    'The screw thread ({screw} mm) is much thinner than the fan hole ({hole} mm). Self-tapping screws may not grip; check with your fan.',
  'diag.magnet.diameterTooLargeForPrintHeight':
    'This magnet diameter makes the boss taller than your printer allows. Maximum diameter: {max} mm.',
  'diag.magnet.upNeedsHeight':
    'Upward-facing magnets need the available installation height: it defines the ceiling plane they contact. Enter it or choose another attachment.',
  'diag.magnet.upColumnTooLow':
    'The upward magnet columns would be too low for pocket, cover and backing. The ceiling plane would need to be at least {needed} mm above the lowest point; it is {available} mm.',
  'diag.magnet.upNoRoomInDepth':
    'The upward magnet columns do not fit next to the centre-line features (connectors, clips) in this module depth.',
  'diag.magnet.overrideReducesSupport':
    'Fewer magnet sites than the automatic layout reduce the support of each module. Test the holding force.',
  'diag.spring.travelBelowPreload':
    'The spring travel must be at least as large as the preload, otherwise the arms cannot deflect enough.',
  'diag.spring.strainHigh':
    'The spring arms may be strained too much ({strain} % at full travel, guideline {limit} %). Use longer or thinner arms or less travel.',
  'diag.spring.estimateOnly':
    'Spring force and strain are estimates from beam theory with an assumed material stiffness. Test with the spring calibration print.',
  'diag.clip.needsInline':
    'Printed clips need the fans between the magnets (on the plate). Change the fan position or the mounting method.',
  'diag.clip.strainHigh':
    'The clip arms may be strained too much when snapping on ({strain} %, guideline {limit} %). Use longer or thinner arms or a smaller lip.',
  'diag.clip.zoneTooNarrow':
    'The clip arm and its travel do not fit into the spacer zone beside the fan.',
  'diag.clip.armTooLong': 'The clip arm is too long for the module depth.',
  'diag.connector.notDovetail': 'A dovetail tab must be wider at the tip than at the root.',
  'diag.connector.noRoomInDepth': 'The dovetail tab is too wide for the module depth.',
  'diag.cable.noRoom':
    'The cable guide does not fit between the mounting features and the module edge. Use a narrower cable width or a deeper radiator opening.',
  'diag.layout.spacingTooSmall':
    'The spacing between fans must be at least {min} mm so that every module end can carry its mounting sites.',
  'diag.layout.obstructionConflict':
    'No fan layout avoids the obstructions. Move or shrink an obstruction, use fewer fans or a smaller fan.',
  'diag.layout.noSiteFits':
    'A module has no spacer zone wide enough for a mounting site. Use fewer fans, a smaller magnet or a shorter spring arm.',
  'diag.layout.tooManyModules':
    'More than {max} modules would be needed. Use a larger build volume or a smaller coverage.',
  'diag.layout.noRoom': 'No fan position remains for the chosen settings.',
  'diag.obstruction.hitsMountingSite':
    'An obstruction cuts into the magnet or spring mounting area of {feature}. Do not cut through mounting sites; move the obstruction or the sites.',
  'diag.height.sticksOut':
    'Height hint: the assembly is {assembly} mm tall but only {available} mm are available. It will likely stick out by about {amount} mm above or below the radiator.',
  'field.method.screws': 'Countersunk fan screws (driven from the mount into the fan)',
  'field.heightClearanceMm.hint':
    'Vertical space kept free of the available height for insertion (only used when the height is known).',
  'field.automatic': 'automatic',
  'clip.estimate': 'Estimated strain while snapping on: {strain} % (beam theory, not measured).',
  'summary.fansFuture': 'Prepared positions',
  'diag.layout.noModuleCut':
    'The fans cannot be split into modules that fit your printer: one stretch of plate between possible cut points is longer than {limit} mm. Use a larger build plate, fewer fans or a different spacing.',
  'diagram.place.title': 'Fan position: below the plate or between the magnets',
  'diagram.place.desc':
    'Two side views along the radiator. Left: the fan hangs below the plate and the magnet boss rises above it, so fan and boss heights add up. Right: the fan stands on the plate between the magnet bosses, so only the taller of the two sets the height.',
  'diagram.place.under': 'Below the plate',
  'diagram.place.inline': 'Between the magnets',
  'diagram.place.plate': 'Plate',
  'diagram.place.boss': 'Magnet boss',
  'diagram.place.fan': 'Fan',
  'diagram.place.total': 'Total height',
  'diagram.arm.title': 'Press-fit spring arm (top view)',
  'diagram.arm.desc':
    'A thin wall bends in the plane of the print layers. It is fixed to the plate only at the root post, cut free by a window, and carries a contact pad that protrudes past the radiator wall by the preload. Behind the arm the window leaves room for the travel.',
  'diagram.arm.wall': 'Radiator wall',
  'diagram.arm.post': 'Root post (fillet)',
  'diagram.arm.beam': 'Spring arm',
  'diagram.arm.pad': 'Contact pad',
  'diagram.arm.preload': 'Preload',
  'diagram.arm.travel': 'Travel (window)',
  'diagram.arm.plate': 'Plate',
  'diagram.dove.title': 'Dovetail module connector (top view)',
  'diagram.dove.desc':
    'The right end of one module carries a tab that widens towards its tip. The next module has a matching socket with clearance on each side and extra depth along the radiator for thermal expansion. Modules are joined by lowering one onto the other.',
  'diagram.dove.tab': 'Tab',
  'diagram.dove.socket': 'Socket',
  'diagram.dove.clearance': 'Clearance',
  'diagram.dove.gap': 'Expansion gap',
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
  'bom.fansFuture':
    '{count} further fan position(s) are prepared (opening and holes) for fans you add later.',
  'bom.screws':
    '{count}× countersunk fan screw, head diameter {head} mm, thread diameter about {shank} mm, overall length {len} mm incl. head (driven from the mount into the fan; about {engage} mm reach into the fan)',
  'bom.rubberPins':
    '{count}× rubber fan mounting pin (neck seat {hole} mm hole, {neck} mm neck length) — fit to your pins; no universal compatibility is claimed',
  'bom.clipsNote': 'The fans are held by printed clips; no fan screws are needed.',
  'bom.siliconePads':
    '{count}× rubber or silicone contact pad for the spring arm recesses (optional, protects paint, adds friction)',
  'bom.cableTies': 'Cable ties (about 2.5 mm wide) for the tie points',
  'bom.sensorProbe': 'Temperature probe of {d} mm diameter for the sensor holder (not included)',
  'bom.springs':
    '{count} compliant spring arm(s) are part of the printed modules (no extra parts).',
  'bom.adhesive': 'Adhesive suitable for your plastic (e.g. cyanoacrylate) for the cover discs',
  'bom.printedPart': '{count}× {file}',
  'bom.volume': 'Solid model volume of all printed parts: {volume} cm³',
  'bom.mass': 'Approximate solid mass at {density} g/cm³: {mass} g',
  'bom.noCoverNote': 'The cover discs are separate parts and are listed above with their quantity.',

  'instr.title': 'Assembly instructions',
  'instr.intro':
    'These instructions match your configuration: {fans} × {size} mm fan(s), {modules} module(s), mounting: {mounting}.',
  'instr.mount.magnet-side': 'side-facing magnets ({count} × {d} × {t} mm)',
  'instr.mount.magnet-up': 'upward-facing magnets ({count} × {d} × {t} mm)',
  'instr.mount.magnet-side-up': 'side- and upward-facing magnets ({count} × {d} × {t} mm)',
  'instr.mount.press-fit': 'compliant press fit (spring arms, no magnets)',
  'instr.mount.magnet-side-press-fit':
    'side-facing magnets ({count} × {d} × {t} mm) plus spring arms',
  'instr.step.calibration.title': 'Print the calibration parts first',
  'instr.step.calibration.text':
    'Print the files in the calibration folder. They use your exact settings. Variants are marked with 1 to 5 dots (spring variants with 1 to 3). Check which variant fits: the magnet slides into its pocket without force but cannot fall out; the cover disc lies flush in its recess; the fan screw (or rubber pin) fits its hole; the spring arms deflect smoothly and spring back; the connector tab slides into the socket; and the fit slice slides into the radiator opening. If a different variant fits better, change the clearance in the advanced settings and regenerate. A good fit confirms dimensions only; it does not prove holding force, long-term safety or heat resistance.',
  'instr.step.print.title': 'Print the modules and the small parts',
  'instr.step.print.text':
    'Print each part as exported (plate flat on the bed). The quantities are in the bill of materials. Nozzle diameter in your settings: {nozzle} mm. Supports are not intended; horizontal magnet pockets use a 45° teardrop roof and cable-guide lips have a 45° underside. Use a material suited for the radiator temperature: PLA is not recommended near a heat source; PETG or ASA may be suitable depending on the actual temperature and load. Spring arms and clips bend along the printed layers; do not print them in another orientation. Verify the surface temperature of your radiator.',
  'instr.step.print.noTeardrop':
    'Teardrop roofs are switched off in your settings. The horizontal magnet pockets then need support material or bridging that your printer must handle.',
  'instr.step.magnets.title': 'Insert the magnets',
  'instr.step.magnets.text':
    'Insert one magnet into each pocket from the radiator-facing side. Keep all magnets of one side with the same orientation, and handle them carefully: neodymium magnets can pinch skin and chip. Keep them away from electronics and pacemakers.',
  'instr.step.covers.title': 'Glue the cover discs',
  'instr.step.covers.text':
    'Apply a little adhesive to the printed ledge around the magnet (plastic to plastic, not onto the magnet) and press the cover disc into the recess so it ends flush with the surface. Let it cure fully. The cover keeps the magnet captive.',
  'instr.step.fans.title': 'Mount the fans',
  'instr.step.fans.screwsUnder':
    "Hold each fan directly below the plate with its airflow arrow pointing towards the plate (airflow towards +Z). Drive the four countersunk screws ({head} mm head, {len} mm long) from the top of the plate through the holes into the fan's mounting holes. The heads end flush in the countersinks; do not overtighten. Route the cable to the side you need.",
  'instr.step.fans.screwsInline':
    "Place each fan on top of the plate, between the magnet bosses, with its airflow arrow pointing away from the plate (airflow towards +Z). Drive the four countersunk screws ({head} mm head, {len} mm long) from the UNDERSIDE of the plate (the side that lay on the print bed) up into the fan's mounting holes. The heads end flush in the countersinks; do not overtighten.",
  'instr.step.fans.rubber':
    "Fit rubber mounting pins through the fan's holes and pull them into the plate holes until the neck seats. Dimensions of commercial pins differ; test one pin first.",
  'instr.step.fans.clips':
    'Press each fan straight down onto the plate between the clip arms until the lips snap over the frame. To remove it, pull the two arms outwards one after the other.',
  'instr.step.install.title': 'Install in the radiator',
  'instr.install.order': 'Insert the modules from left to right as shown in the 3D preview.',
  'instr.install.connectors':
    'Join neighbouring modules by lowering each dovetail tab vertically into the socket of the next module; the socket leaves some play along the radiator for thermal expansion.',
  'instr.install.noConnectors':
    'The modules are not connected to each other; each module holds itself.',
  'instr.install.magnetSide':
    'Side-facing magnets hold against the radiator walls in shear: friction is what carries the weight.',
  'instr.install.magnetUp':
    'Upward-facing magnets need a steel surface above the module (the ceiling plane at your stated height). Check that it exists and is flat.',
  'instr.install.press':
    'Press-fit spring arms are pushed in with a small force and clamp the module between the walls. Estimated installation force per arm at the preload deflection: about {force} N (beam theory, assumed material stiffness; not measured).',
  'instr.install.cable':
    'Press the fan cables under the lips of the cable guide, or fasten them with cable ties at the tie points.',
  'instr.install.height':
    'Your assembly is about {amount} mm taller than the available height you entered, so it will likely stick out above or below the radiator.',
  'instr.install.future':
    'Empty fan positions are fitted with the printed blanking plugs until you add a fan.',
  'instr.step.test.title': 'Test before relying on it',
  'instr.step.test.text':
    'With the fans off, check by hand that every module holds firmly and cannot slide or fall, also with the radiator warm. Holding force depends on the cover disc, paint, steel geometry and temperature, or on the spring arms and wall distance, and cannot be calculated here. Consider a secondary retention. Never leave a fan running unattended until you have verified the installation.',
  'instr.step.safety.title': 'Safety notice',
  'instr.step.safety.text':
    'This generator does not certify a safety-rated product. You are responsible for verifying material suitability, temperature and fastening for your installation.',
  'readme.text':
    'Radiator Fan Generator package\n\nstl/            printable parts (STL, units: millimetres)\ncalibration/    small test prints (optional, print these first)\nconfiguration.json   settings used (re-import in the web app)\nbill-of-materials.txt   what to buy and print\nassembly-instructions.html   open in a browser\n\nSTL files carry no units; all coordinates are millimetres.\nThe design is experimental and not validated by physical tests.\n',
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;
