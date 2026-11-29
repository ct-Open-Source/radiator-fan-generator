# Radiator Fan Generator

Generate **3D-printable fan mounts for panel radiators** from a few measurements, entirely in your browser.
Enter the clear opening of your radiator, pick a standard PC fan, choose how the mount holds in the radiator (magnets, press fit or both), set your printer, inspect the assembly in 3D, and download
validated STL files, calibration test prints, a bill of materials and assembly instructions.

German version: [README.de.md](README.de.md) · Live site: <https://ct-open-source.github.io/radiator-fan-generator/>

> **Experimental.** The mechanical design has **not** been validated by any physical test and no slicer has been run on the output.
> Print the calibration parts first, test the holding force on your own radiator, and check material and temperature suitability yourself.
> PLA is not recommended near a heat source. This tool does not certify a safety-rated product. Details: [docs/VALIDATION.md](docs/VALIDATION.md).

## What it does

- **Radiator measurements** (opening depth, coverage width) explained with technical drawings. The **available height is optional**: it is only a hint, and if your build is taller you are told it will likely stick out above or below the radiator.
- **Fan catalog 40–140 mm and custom fans**, with live compatibility: every size shows whether it fits, how many fit, and _why not_ (with the numbers).
- **Fan position**: below the plate, or **between the magnets** (standing on the plate; considerably lower).
- **Fan attachment**: countersunk screws **driven from the mount into the fan** (default 8 mm overall, 5 mm head), rubber pins, or printed clips. Screws, rubber and clips produce genuinely different geometry.
- **Radiator attachment**: side-facing magnets, upward-facing magnets, both, **press fit without magnets** (compliant spring arms, optional rubber/silicone pad recess), or magnets plus spring arms. Magnets use a two-stage pocket with separate **cover discs**; limits for magnet size are calculated from the actual geometry.
- **Layout**: maximum or custom number of fans, custom spacing, material-saving sections, empty positions as closed / open / **prepared for later fans (with blanking plugs)**, automatic split into modules that fit your printer, **dovetail connectors** with room for thermal expansion, identical modules exported once.
- **Obstructions** (pipes, brackets, fins) as exclusion boxes: fans are placed around them, other overlaps are cut out, impossible layouts are explained.
- **Cable management**: tie points, or a **filament-saving open guide** (short rails with retaining lips) on one side between the mounting positions.
- **Extras**: temperature-probe holder, rounded corners and bottom chamfer.
- **Interactive 3D preview** (Web Worker + Three.js): orbit, views, projection, layers, exploded view, **cross-section**, obstruction layer, module selection.
- **Calibration prints** from your own configuration (magnet pocket, cover recess, fastener holes, spring coupon, connector, radiator fit slice) — only the ones that apply.
- Binary STL export; each file is **re-validated by an independent checker** (watertight, winding, volume, single shell). ZIP package with `stl/`, `calibration/`, `configuration.json`, `bill-of-materials.txt`, `assembly-instructions.html` (adapted to your choices), `README.txt`.
- English and German UI, decimal point or comma, JSON import/export, share links, local persistence (deletable). No server, account, tracking or CDN.

## Not implemented (be aware)

Protective grilles (the fan's holes are used by the mount-to-fan screws) · covered cable channels · secondary-retention eyelets · electronics end modules · in-view dimension labels · diagonal placement on the print bed · hollow upward-magnet columns.
Everything mechanical — including the **press-fit springs, clips, dovetail connectors and cable guide** — is new and **unvalidated**. See [docs/ROADMAP.md](docs/ROADMAP.md), [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) and [docs/VALIDATION.md](docs/VALIDATION.md).

## Use

1. Measure the **clear inside** of the radiator at its **narrowest** point (see "How to measure" in the app).
2. Enter opening depth and coverage width; choose a fan size and thickness. Add the available height if you know it.
3. Choose the fan position and the attachment methods; set magnet sizes (limits are shown) and your printer's build volume.
4. Check the preview and the messages. Download the ZIP and follow `assembly-instructions.html`; **print the calibration parts first**.

## Development

Requires Node ≥ 22.12 (see `.nvmrc`) and npm.

```
npm ci
npm run dev              # http://localhost:5173/radiator-fan-generator/
npm run typecheck && npm run lint && npm run format:check
npm test                 # unit, property-based and geometry tests (Vitest, fast-check)
npx playwright install   # once
npm run test:e2e         # builds and tests the production build under the Pages subpath
npm run build            # output in dist/
```

Start with [AGENTS.md](AGENTS.md), [HANDOVER.md](HANDOVER.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Contributions: [CONTRIBUTING.md](CONTRIBUTING.md).

## Deployment (GitHub Pages)

The site is static and built with `base: '/radiator-fan-generator/'`. `.github/workflows/deploy.yml` deploys on pushes to `main`; Pages is set to "GitHub Actions". Maintainers should protect `main` so it changes only through reviewed pull requests.

## License

**Apache License 2.0** — see [LICENSE](LICENSE) and [ADR-0006](docs/adr/0006-no-license-assigned.md). The STL files, bills of materials and instructions the application generates for you are **your output**; the project claims no rights over them.
