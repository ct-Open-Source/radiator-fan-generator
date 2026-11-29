import { unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { parseConfigJson } from '../../src/config/validate';
import { validateBinaryStl } from '../../src/export/validateStl';
import {
  buildBomText,
  buildInstructionsHtml,
  buildZip,
  escapeHtml,
  summarize,
  type PackageInput,
} from '../../src/export/package';
import { generate, makeConfig } from './helpers';

async function input(
  language: 'en' | 'de' = 'en',
  patch?: Parameters<typeof makeConfig>[0],
): Promise<PackageInput> {
  const config = makeConfig(patch);
  const { result, solution } = await generate(config);
  return {
    config,
    solution,
    parts: result.parts,
    calibration: result.calibration,
    generator: result.generator,
    language,
  };
}

describe('package export (REQ-EXP-003, REQ-EXP-005)', () => {
  it('ZIP contains every part, the configuration, BOM and instructions', async () => {
    const zip = unzipSync(buildZip(await input()));
    const names = Object.keys(zip).sort();
    expect(names).toContain('README.txt');
    expect(names).toContain('configuration.json');
    expect(names).toContain('bill-of-materials.txt');
    expect(names).toContain('assembly-instructions.html');
    expect(names.filter((n) => n.startsWith('stl/')).length).toBeGreaterThan(1);
    expect(names.filter((n) => n.startsWith('calibration/')).length).toBe(4);
  });

  it('every STL inside the ZIP validates independently after the round trip', async () => {
    const zip = unzipSync(buildZip(await input()));
    for (const [name, bytes] of Object.entries(zip)) {
      if (!name.endsWith('.stl')) continue;
      const report = validateBinaryStl(bytes);
      expect(report.problems, name).toEqual([]);
      expect(report.componentCount, name).toBe(1);
    }
  });

  it('configuration.json in the package re-imports to the same configuration', async () => {
    const inp = await input();
    const zip = unzipSync(buildZip(inp));
    const parsed = parseConfigJson(new TextDecoder().decode(zip['configuration.json']!));
    expect(parsed.config).toEqual(inp.config);
  });

  it('the ZIP is byte-identical for identical input', async () => {
    const a = buildZip(await input());
    const b = buildZip(await input());
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(true);
  });

  it('BOM quantities match the generated parts (REQ-EXP-004)', async () => {
    const inp = await input();
    const s = summarize(inp);
    const cover = inp.parts.find((p) => p.kind === 'cover')!;
    expect(cover.quantity).toBe(s.magnetCount);
    expect(s.screwCount).toBe(s.fanCount * 4);
    expect(inp.parts.filter((p) => p.kind === 'module').reduce((n, p) => n + p.quantity, 0)).toBe(
      s.moduleCount,
    );
    const text = buildBomText(inp);
    expect(text).toContain(`${s.fanCount}× PC fan 80`);
    expect(text).toContain(`${s.magnetCount}× neodymium disc magnet`);
    expect(text).toContain(cover.fileName);
    expect(text).toMatch(/solid mass/i);
    expect(text).toMatch(/slicer/i); // distinguishes model mass from real filament use
  });

  it('German output uses decimal commas and German text', async () => {
    const text = buildBomText(await input('de'));
    expect(text).toContain('Stückliste');
    expect(text).toMatch(/\d,\d/);
  });

  it('instructions are valid-looking HTML, escaped, in the right language, and honest about missing features', async () => {
    const html = buildInstructionsHtml(await input('en'));
    expect(html.startsWith('<!doctype html>')).toBe(true);
    expect(html).toContain('<html lang="en">');
    expect(html).toMatch(/not connected to each other/);
    expect(html).toMatch(/PLA is not recommended/);
    expect(html).not.toMatch(/\{\w+\}/); // no unfilled placeholders
    const noTeardrop = buildInstructionsHtml(
      await input('en', (c) => (c.design.teardropPockets = false)),
    );
    expect(noTeardrop).toMatch(/Teardrop roofs are switched off/);
  });

  it('escapes HTML metacharacters', () => {
    expect(escapeHtml(`<script>"x"&'y'</script>`)).toBe(
      '&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;',
    );
  });
});

describe('BOM and instructions follow the configuration (REQ-EXP-005)', () => {
  it('screws: countersunk screw line with head, length and reach into the fan; wording depends on the fan position', async () => {
    const under = await input('en');
    const bom = buildBomText(under);
    expect(bom).toMatch(/countersunk fan screw, head diameter 5 mm/);
    expect(bom).toMatch(/overall length 8 mm incl\. head/);
    expect(bom).toMatch(/about 5\.6 mm reach into the fan/);
    expect(buildInstructionsHtml(under)).toMatch(/from the top of the plate/);
    const inline = await input('en', (c) => (c.fans.placement = 'inline'));
    expect(buildInstructionsHtml(inline)).toMatch(/UNDERSIDE of the plate/);
  });

  it('rubber and clips list their own hardware instead of screws', async () => {
    const rubber = buildBomText(await input('en', (c) => (c.fanMounting.method = 'rubber')));
    expect(rubber).toMatch(/rubber fan mounting pin/);
    expect(rubber).not.toMatch(/countersunk/);
    const clipInput = await input('en', (c) => {
      c.fanMounting.method = 'clips';
      c.fans.placement = 'inline';
    });
    expect(buildBomText(clipInput)).toMatch(/held by printed clips/);
    expect(buildInstructionsHtml(clipInput)).toMatch(/snap over the frame/);
  });

  it('press fit: no magnets or adhesive, spring force estimate labelled as not measured', async () => {
    const press = await input('en', (c) => (c.attachment.method = 'press-fit'));
    const bom = buildBomText(press);
    expect(bom).not.toMatch(/neodymium/);
    expect(bom).not.toMatch(/cyanoacrylate/);
    const html = buildInstructionsHtml(press);
    expect(html).toMatch(/spring arms/);
    expect(html).toMatch(/not measured/);
    expect(html).not.toMatch(/Insert one magnet/);
  });

  it('height hint, connectors, cable and prepared positions show up in the instructions', async () => {
    const html = buildInstructionsHtml(
      await input('en', (c) => {
        c.radiator.availableHeightMm = 30;
        c.connectors.enabled = true;
        c.radiator.coverageWidthMm = 600;
        c.cable.mode = 'guide';
        c.fans.populationMode = 'count';
        c.fans.count = 1;
        c.fans.emptySlots = 'future';
      }),
    );
    expect(html).toMatch(/will likely stick out above or below the radiator/);
    expect(html).toMatch(/dovetail tab/);
    expect(html).toMatch(/cable guide/);
    expect(html).toMatch(/blanking plugs/);
  });

  it('German instructions carry the same adaptive content', async () => {
    const html = buildInstructionsHtml(await input('de', (c) => (c.fans.placement = 'inline')));
    expect(html).toContain('UNTERSEITE der Platte');
    expect(html).not.toMatch(/\{\w+\}/);
  });

  it('the ZIP lists the plug, sensor holder and every calibration part that applies', async () => {
    const inp = await input('en', (c) => {
      c.accessories.sensorHolder = true;
      c.fans.populationMode = 'count';
      c.fans.count = 1;
      c.fans.emptySlots = 'future';
    });
    const names = Object.keys(unzipSync(buildZip(inp)));
    expect(names.some((n) => n.startsWith('stl/blanking-plug'))).toBe(true);
    expect(names.some((n) => n.startsWith('stl/sensor-holder'))).toBe(true);
    expect(names).toContain('calibration/calibration-fastener-hole.stl');
  });
});
