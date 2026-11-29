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
