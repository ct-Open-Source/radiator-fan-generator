# Research log

All entries were gathered on **2026-11-29** (date accessed) unless noted. Status labels:

- **Documented** – stated by a cited source.
- **Assumption** – engineering judgement, not backed by a source.
- **Default** – a proposed starting value used by the app; **not validated**.
- **Verified** – confirmed by running code in this repository (tests), not a physical test.

Confidence: **high / medium / low**. Where sources conflict, both values are recorded.
Nothing here has been confirmed by a physical test. See [VALIDATION.md](VALIDATION.md).

> Search tooling note: web search returned page snippets, not always the full primary
> documents. Entries say so where it matters. Primary documents still worth reading are listed
> under "Open questions".

## Software

### R-SW-001 Manifold-3D JavaScript API (Verified)

- **Finding:** `manifold-3d@3.5.5` (Apache-2.0) exposes `Module()` → `ManifoldToplevel` with
  `Manifold`, `CrossSection`, `Mesh`, `setup()`. WASM objects are **not garbage collected**; `delete()`
  must be called. `Manifold.extrude(polygons, height, …)`, `cylinder(height, rLow, rHigh, segments, center)`,
  `union/difference/intersect`, `getMesh()` → `vertProperties` (Float32Array), `triVerts` (Uint32Array),
  `status()`, `volume()`, `boundingBox()`. `rotate([x,y,z])` takes degrees. `ExecutionContext` offers cancellation/progress.
- **Source:** shipped typings `manifold.d.ts`, `manifold-encapsulated-types.d.ts`,
  `manifold-global-types.d.ts` of the installed package; docs: <https://manifoldcad.org/docs/jsapi/>,
  <https://github.com/elalish/manifold> (the web pages were not re-fetched; the installed typings are
  authoritative for the pinned version).
- **Implications:** all geometry uses scoped ownership (`src/geometry/kernel.ts`). `ExecutionContext`
  cancellation is **not** used; cancellation is by supersession ([ADR-0004](adr/0004-supersession-instead-of-cancellation.md)).
- **Confidence:** high. **Uncertainty:** `ExecutionContext` behaviour not evaluated.

### R-SW-002 Selected versions and licenses (Documented via `npm view`)

| Package                               | Version                   | License                                                  |
| ------------------------------------- | ------------------------- | -------------------------------------------------------- |
| manifold-3d                           | 3.5.5                     | Apache-2.0                                               |
| three                                 | 0.187.0                   | MIT                                                      |
| vite                                  | 8.4.0                     | MIT                                                      |
| react / react-dom                     | 19.3.1                    | MIT                                                      |
| typescript                            | 6.0.3 (see R-SW-003)      | Apache-2.0                                               |
| vitest                                | 5.1.2                     | MIT                                                      |
| fast-check                            | 4.11.0                    | MIT                                                      |
| @playwright/test                      | 1.65.1                    | Apache-2.0                                               |
| @axe-core/playwright (dev)            | 4.14.1                    | **MPL-2.0** (file-level copyleft; dev-only, not shipped) |
| fflate                                | 0.8.3                     | MIT                                                      |
| eslint / typescript-eslint / prettier | 10.16.0 / 8.74.0 / 3.10.1 | MIT                                                      |

- **Implication:** all runtime dependencies are permissive. `npm audit` reported 0 vulnerabilities at install time.
- **Confidence:** high (registry data). Transitive licenses were **not** audited.

### R-SW-003 Toolchain compatibility (Documented via `npm view`)

- `typescript-eslint@8.74.0` declares peer `typescript >=4.8.4 <6.1.0`, so TypeScript 7.x is not supported → pinned 6.0.3.
- `eslint-plugin-jsx-a11y` declares peer `eslint ^3 … ^9`, so it does not support ESLint 10 → not used; accessibility is
  covered by axe-core in Playwright plus manual rules ([ADR-0001](adr/0001-technology-stack.md)).
- **Confidence:** high. Re-check when typescript-eslint adds TS 7 support.

### R-SW-004 GitHub Pages with Vite (Documented, partially fetched)

- Vite's official static-deploy guide: set `base` to `/<repo>/`, upload `dist` with
  `actions/upload-pages-artifact`, deploy with `actions/deploy-pages`; repository Pages source must be "GitHub Actions".
- **Source:** <https://vite.dev/guide/static-deploy.html>.
- **Implication:** `vite.config.ts` uses `base: '/radiator-fan-generator/'`; E2E runs the production build under that subpath;
  no special headers are required (no SharedArrayBuffer/COOP/COEP). Manual maintainer step documented in the README.
- **Confidence:** medium (search snippets). **Uncertainty:** action versions must be pinned by commit SHA at deployment time by a maintainer.

### R-SW-005 STL, ZIP, WebGL, accessibility (partly Assumption)

- Binary STL layout (80-byte header, uint32 count, 50 bytes/triangle) is long-established; implemented in `src/export/stl.ts` and
  checked by an independent parser (**Verified**). The format was **not** re-verified against a primary specification this session.
- `fflate` `zipSync` produces deterministic output with a fixed `mtime` (**Verified** in tests).
- WCAG 2.2 AA: only automated axe checks are run; **no manual screen-reader review** has been done (**Not yet validated**).
- Three.js on-demand rendering and context-loss handling follow common practice; not benchmarked on low-end GPUs.

## Mechanical

### R-FAN-001 Fan mounting hole patterns (Documented, conflicting variants)

- **Finding:** centre-to-centre hole spacing for square fans: 40→32, 50→40, 60→50, 70→60, 80→71.5, 92→82.5, 120→105, 140→124.5 mm
  (200→154 and 220→170 also listed). Variants: 80 mm sometimes quoted 72; 92 mm 83; Arctic's 140 mm drawing shows **125.00**; some "140 mm" Noctua
  fans use 120 mm spacing; the Noctua NF-A12x25r is a round-frame exception (93×83).
- **Sources:** <https://en.wikipedia.org/wiki/Computer_fan> (table), <https://noctua.at/en/products/fan/nf-a12x25-pwm/specification> (120: 105×105 mm, body 120×120×25),
  <https://support.arctic.de/products/p14-max/techdocs/140mm_fan-Mounting_hole_pattern.pdf>, <https://support.arctic.de/products/p9-max/techdocs/> (92 mm: 82.5).
- **Implication:** catalog in `src/domain/fans.ts` stores the documented values; the UI tells users to verify with calipers. 200 mm is **not** included
  (single secondary source).
- **Confidence:** medium-high for spacing; **low** for hole diameter.
- **Uncertainty:** hole diameter is only anecdotal ("4–4.5 mm usually"); the app uses **4.3 mm (≥60 mm) / 3.4 mm (40, 50 mm) as assumptions**.
  Frame thickness lists and the plate airflow-opening diameters (frame size − 6 to − 8 mm) are **Assumptions** and have not been checked against real fan drawings.

### R-RAD-001 Panel radiator types and depth (Documented, conflicting)

- **Finding:** type code: first digit = number of heating panels, second = number of convector sheets (10, 11, 21, 22, 33). Installation depth varies by manufacturer:
  type 22 ≈ 98–106 mm; type 21 ≈ 66–110 mm depending on source; type 11 ≈ 50–100 mm; type 33 ≈ 155 mm.
- **Sources:** Purmo technical data <https://www.purmo.com/docs/P_TEC_KHK_1-2021_DE_210212_web.pdf> (not read in detail),
  Viessmann Vitoset, OBI guide, a forum thread (weakest source). DIN EN 442 text itself was **not** obtained.
- **Implication:** nominal depth says little about the **usable clear opening between the panels**, which sources do not give. The app therefore only accepts user measurements; the
  default 90 mm is a hypothetical placeholder, not a typical value.
- **Confidence:** low-medium. **Uncertainty:** actual clear gaps, convector-fin geometry, folded edges and brackets — **not researched** ([Open questions](#open-questions)).

### R-MAG-001 Neodymium temperature limits (Documented, grade-dependent)

- **Finding:** typical maximum working temperature N35 ≈ 80 °C, N42H ≈ 120 °C, N42SH ≈ 150 °C; remanence coefficient ≈ −0.11…−0.12 %/°C; coercivity coefficient ≈ −0.55…−0.6 %/°C.
  Ratings depend on magnet shape and magnetic circuit (free-standing magnets demagnetize earlier than ones on steel).
- **Sources:** <https://kjmagnetics.com/blog/temperature-and-neodymium-magnets>, Goudsmit, Eclipse and Arnold grade sheets (via search; vendor documents).
- **Implication:** UI warns that magnets lose strength irreversibly above rating; the app does not model temperature.
- **Confidence:** medium. **Uncertainty:** actual radiator temperatures vs magnet grade is the user's responsibility.

### R-MAG-002 Shear vs tension, air gap (Documented, vendor sources, conflicting)

- **Finding:** shear (sliding) resistance ≈ friction coefficient × normal pull; vendors quote ~15–30 % of rated pull for smooth nickel magnets on smooth steel
  (coefficient 0.1–0.25). One vendor measured door-style shear ≈ half the axial force. Paint, rust and any coating act as an air gap and reduce pull steeply.
- **Sources:** <https://radialmagnet.com/pull-force-explained/>, <https://kjmagnetics.com/blog/how-much-will-a-magnet-hold>, <https://www.kjmagnetics.com/blog/leverage-and-friction-when-using-magnets>, <https://kjmagnetics.com/blog/magnet-shear-force>.
- **Implication:** **no holding force is calculated or advertised.** The 0.6 mm cover disc is a magnetic air gap; the UI and instructions recommend a physical holding test and secondary retention.
- **Confidence:** medium (qualitative), low (any number).

### R-MAT-001 Polymer temperature behaviour (Documented, approximate)

- **Finding:** PLA Tg ≈ 55–65 °C, HDT ≈ 50–55 °C; PETG Tg ≈ 75–85 °C, HDT ≈ 65–75 °C (one source: avoid prolonged use above ~50 °C); ABS Tg ≈ 100–110 °C, HDT ≈ 85–98 °C, with measurable creep above ~70 °C over long periods;
  ASA ≈ ABS-like (no clean figure found). HDT depends on load; creep starts below Tg; load paths in XY perform better than across layers.
- **Sources:** <https://all3dp.com/2/pla-petg-glass-transition-temperature-3d-printing/>, <https://www.wevolver.com/article/petg-temperature-resistance-heat-limits-and-practical-insights-for-engineers>,
  <https://jlc3dp.com/blog/abs-temperature-resistance>, <https://www.specialchem.com/plastics/guide/heat-deflection-temperature-of-plastics>. Filament datasheets were not consulted.
- **Implication:** the UI never recommends PLA for heated installs and phrases PETG/ASA as conditional on the real temperature and load.
- **Confidence:** medium. Manufacturer datasheets for the chosen filament take precedence.

### R-MAT-002 Thermal expansion (NOT established)

- Search did not return reliable printed-part CTE values for PETG/ABS/ASA/PLA (typical unfilled thermoplastics are tens of ×10⁻⁶ /K; anisotropic for FDM).
  Candidate sources: <https://mdpi.com/1996-1944/17/18/4668>, <https://doi.org/10.3390/ma15082764>.
- **Implication:** the current design has **no rigid connection between modules**, so differential expansion over several metres is not restrained. Any future connector must allow for it (open question).
- **Confidence:** none for numbers.

### R-FDM-001 FDM tolerances and clearances (Documented, conflicting)

- **Finding:** ~0.2 mm is a common starting clearance for press/slip fits, but sources range from 0–0.05 mm (tuned printer) to 0.3 mm for horizontal holes, which sag at the top and print elongated or squished
  by 0.1–0.3 mm; holes in general print undersized; highly shrinking materials (ASA) tighten fits.
- **Sources:** <https://wiki.cci.arts.ac.uk/books/digital-fabrication-lab/page/design-the-clearance-and-tolerance>, <https://all3dp.com/2/3d-printing-holes-screw-guide/>,
  <https://john-kray.squarespace.com/design-rules>, <https://www.sovol3d.com/blogs/news/fdm-3d-printing-tolerances-clearances-how-to-design-parts-that-fit>.
- **Implication:** the specified magnet pocket clearance (+0.5 diametral, +0.2 axial) and cover clearance (+0.2) are **Defaults**; the calibration prints (5 variants each) exist to find the real value per printer/material.
- **Confidence:** medium.

### R-FDM-002 Support-free horizontal holes (Assumption)

- 45° "teardrop" roofs are common community practice for printing horizontal holes without supports. **Not sourced here.** Implemented as `teardropPockets` (default on); calibration verifies it per printer.

### R-SNAP-001 Snap-fit / compliant elements (Documented, weak; now implemented but unvalidated)

- **Finding:** worst-case strain is at the cantilever root (beam theory); allowable strain should be a fraction of elongation at break; cantilevers loaded across layers (Z) should be derated heavily (one source: halve the allowable strain);
  generous root fillets are advised without numbers. A PETG modulus of ~3.5 GPa and a 10–15 % working fraction of elongation at break are quoted by blog/video sources — **not datasheet values**.
- **Sources:** <https://www.core77.com/posts/65318/how-to-design-snap-fit-components>, <https://www.fictiv.com/articles/how-to-design-snap-fit-components>, <https://hackaday.com/2022/11/11/oh-snap-3d-printing-snapping-parts-without-breakage>.
- **Implication:** compliant press fit **and** printed clips are implemented as thin walls that bend **in the XY plane (along the layers)**, with a tension-side root fillet; the spec's 0.75 mm interference and 2 mm travel are the defaults. Strain and force are beam-theory **estimates** with an assumed 1500 MPa modulus and a 2 % strain guideline — **not measured, not datasheet values**. Nothing in this entry is a validated recommendation.
- **Confidence:** low.

### R-MESH-001 Pinches in boolean results (Verified in this repository)

- **Finding:** a Manifold result can be a valid manifold while two surface sheets touch along an edge or at a point; after STL welding that appears as degenerate triangles or non-manifold edges. Found by a property-based test; nine classes fixed (GEOMETRY.md §7, ADR-0009). Source: this repository's tests; not a statement about Manifold's documented guarantees.
- **Implication:** design rules + strict validation. **Confidence:** high for the observed classes; **uncertainty:** further classes may exist.

## Licensing

### R-LIC-001 Organization conventions (Documented, incomplete)

- The c't Open Source GitHub organization (<https://github.com/ct-open-source>) hosts ~65 repositories; the only license found was **CC BY-SA 4.0** for the info-graphics repository.
  Licenses of other repositories were not confirmed. **Decision:** the repository is licensed under **Apache-2.0**, generated models are the user's output ([ADR-0006](adr/0006-no-license-assigned.md)).

## Open questions

Not yet researched (do not treat the app as informed about these):

1. Real clear opening between panels, convector-fin geometry, folded edges, pipes and brackets for radiator types 10/11/21/22/33 (manufacturer drawings).
2. Fan drawings per manufacturer (frame corner radii, bore diameter, cable exit, hole diameter) and PC fan screw standards.
3. Commercial rubber fan mounts (dimensions, compatibility).
4. Thermal expansion of printed PETG/ASA; creep data at 40–70 °C.
5. Primary STL/WCAG 2.2 specification review; screen-reader testing.
6. Measured holding force of printed side magnets on real radiators (needs hardware).
