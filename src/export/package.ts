import { zipSync } from 'fflate';
import type { GeneratorConfig } from '../config/types';
import type { GeneratedPart } from '../geometry/generate';
import { formatNumber, translate, type Language, type MessageKey } from '../i18n';
import { screwPilotDepthMm } from '../solver/derived';
import type { Solution } from '../solver/solve';

/**
 * Bill of materials, assembly instructions and the ZIP package. Pure functions of the
 * solved configuration and the generated parts, so the BOM can never disagree with the
 * geometry (quantities come from the same layout/part data).
 */

/** Density used for the mass ESTIMATE of the solid model (PETG-like). Not a measurement. */
export const ESTIMATE_DENSITY_G_PER_CM3 = 1.27;

export interface PackageInput {
  config: GeneratorConfig;
  solution: Solution;
  parts: readonly GeneratedPart[];
  calibration: readonly GeneratedPart[];
  generator: string;
  language: Language;
}

export interface BomSummary {
  fanCount: number;
  magnetCount: number;
  coverCount: number;
  screwCount: number;
  moduleCount: number;
  uniquePartCount: number;
  totalVolumeCm3: number;
  massGrams: number;
}

export function summarize(input: Pick<PackageInput, 'solution' | 'parts'>): BomSummary {
  const layout = input.solution.layout;
  const fanCount = layout?.fanCount ?? 0;
  const magnetCount = layout
    ? layout.modules.reduce((n, m) => n + m.magnetSitesLocalXMm.length * 2, 0)
    : 0;
  const printed = input.parts;
  const totalVolumeMm3 = printed.reduce((sum, p) => sum + p.volumeMm3 * p.quantity, 0);
  const totalVolumeCm3 = totalVolumeMm3 / 1000;
  return {
    fanCount,
    magnetCount,
    coverCount: magnetCount,
    screwCount: fanCount * 4,
    moduleCount: layout?.moduleCount ?? 0,
    uniquePartCount: printed.length,
    totalVolumeCm3,
    massGrams: totalVolumeCm3 * ESTIMATE_DENSITY_G_PER_CM3,
  };
}

function bomScrewLengthMm(config: GeneratorConfig): number {
  // Fan thickness plus engagement, reduced so the tip stays inside the blind pilot hole.
  return Math.round((config.fans.thicknessMm + screwPilotDepthMm(config) - 0.5) * 2) / 2;
}

export function buildBomText(input: PackageInput): string {
  const { config, solution, parts, calibration, language: L } = input;
  const t = (key: MessageKey, params?: Record<string, string | number>): string =>
    translate(L, key, params);
  const n = (v: number, digits = 2): string => formatNumber(v, L, digits);
  const s = summarize(input);
  const lines: string[] = [];
  lines.push(
    t('bom.title'),
    '='.repeat(t('bom.title').length),
    t('bom.generatedBy', { generator: input.generator }),
    '',
  );

  lines.push(t('bom.section.purchased'));
  lines.push(
    '- ' +
      t('bom.fans', {
        count: s.fanCount,
        size: solution.fan.sizeMm,
        thickness: n(config.fans.thicknessMm),
      }),
    '- ' +
      t('bom.magnets', {
        count: s.magnetCount,
        d: n(config.attachment.magnetDiameterMm),
        t: n(config.attachment.magnetThicknessMm),
      }),
    '- ' +
      t('bom.screws', {
        count: s.screwCount,
        dia: n(config.design.screwPilotDiameterMm / 0.8, 1),
        len: n(bomScrewLengthMm(config), 1),
        pilot: n(config.design.screwPilotDiameterMm),
      }),
    '',
    t('bom.section.consumables'),
    '- ' + t('bom.adhesive'),
    '',
    t('bom.section.printed'),
  );
  for (const p of parts)
    lines.push('- ' + t('bom.printedPart', { count: p.quantity, file: p.fileName }));
  lines.push('- ' + t('bom.noCoverNote'), '');
  if (calibration.length) {
    lines.push(t('bom.section.calibration'));
    for (const p of calibration)
      lines.push('- ' + t('bom.printedPart', { count: 1, file: p.fileName }));
    lines.push('');
  }
  lines.push(
    t('bom.section.estimates'),
    '- ' + t('bom.volume', { volume: n(s.totalVolumeCm3, 1) }),
    '- ' + t('bom.mass', { density: n(ESTIMATE_DENSITY_G_PER_CM3), mass: n(s.massGrams, 0) }),
    '- ' + t('summary.massNote'),
    '',
  );
  return lines.join('\n');
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildInstructionsHtml(input: PackageInput): string {
  const { config, solution, language: L } = input;
  const t = (key: MessageKey, params?: Record<string, string | number>): string =>
    escapeHtml(translate(L, key, params));
  const n = (v: number, digits = 2): string => formatNumber(v, L, digits);
  const s = summarize(input);

  const steps: Array<[MessageKey, MessageKey]> = [
    ['instr.step1.title', 'instr.step1.text'],
    ['instr.step2.title', 'instr.step2.text'],
    ['instr.step3.title', 'instr.step3.text'],
    ['instr.step4.title', 'instr.step4.text'],
    ['instr.step5.title', 'instr.step5.text'],
    ['instr.step6.title', 'instr.step6.text'],
    ['instr.step7.title', 'instr.step7.text'],
    ['instr.step8.title', 'instr.step8.text'],
  ];
  const body = steps
    .map(([title, text], index) => {
      const extra =
        index === 1 && !config.design.teardropPockets
          ? `<p><strong>${t('instr.step2.noTeardrop')}</strong></p>`
          : '';
      const params = { nozzle: n(config.printer.nozzleDiameterMm) };
      return `<li><h2>${t(title)}</h2><p>${t(text, params)}</p>${extra}</li>`;
    })
    .join('\n');
  return `<!doctype html>
<html lang="${L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t('instr.title')}</title>
<style>
body{font:16px/1.5 system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#1b2430}
h1{font-size:1.6rem} h2{font-size:1.15rem;margin:1.2rem 0 .2rem} .warn{border-left:4px solid #b45309;background:#fff7ed;padding:.6rem .9rem}
ol{padding-left:1.2rem}
</style>
</head>
<body>
<h1>${t('instr.title')}</h1>
<p class="warn">${t('app.experimental')}</p>
<p>${t('instr.intro', {
    fans: s.fanCount,
    size: solution.fan.sizeMm,
    modules: s.moduleCount,
    magnets: s.magnetCount,
    d: n(config.attachment.magnetDiameterMm),
    t: n(config.attachment.magnetThicknessMm),
  })}</p>
<ol>
${body}
</ol>
</body>
</html>
`;
}

/** Fixed timestamp keeps the ZIP byte-identical for identical input (determinism). */
const ZIP_MTIME = new Date(Date.UTC(2000, 0, 1));

export function buildZip(input: PackageInput): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const files: Record<string, Uint8Array> = {
    'README.txt': encoder.encode(translate(input.language, 'readme.text')),
    'configuration.json': encoder.encode(JSON.stringify(input.config, null, 2) + '\n'),
    'bill-of-materials.txt': encoder.encode(buildBomText(input)),
    'assembly-instructions.html': encoder.encode(buildInstructionsHtml(input)),
  };
  for (const part of input.parts) files[`stl/${part.fileName}`] = part.stl;
  for (const part of input.calibration) files[`calibration/${part.fileName}`] = part.stl;
  const entries: Record<string, [Uint8Array, { mtime: Date; level: 0 | 6 }]> = {};
  for (const name of Object.keys(files).sort()) {
    entries[name] = [files[name]!, { mtime: ZIP_MTIME, level: name.endsWith('.stl') ? 6 : 6 }];
  }
  return zipSync(entries) as Uint8Array<ArrayBuffer>;
}
