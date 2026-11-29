import { zipSync } from 'fflate';
import type { GeneratorConfig } from '../config/types';
import type { GeneratedPart } from '../geometry/generate';
import { formatNumber, translate, type Language, type MessageKey } from '../i18n';
import { countParts } from '../solver/counts';
import { springEstimate } from '../solver/compliant';
import { usesMagnets, usesSprings, usesSideMagnets, usesUpMagnets } from '../solver/derived';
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
  springArmCount: number;
  futureCount: number;
  moduleCount: number;
  uniquePartCount: number;
  totalVolumeCm3: number;
  massGrams: number;
}

export function summarize(input: Pick<PackageInput, 'solution' | 'parts'>): BomSummary {
  const counts = countParts(input.solution.config, input.solution.layout);
  const totalVolumeMm3 = input.parts.reduce((sum, p) => sum + p.volumeMm3 * p.quantity, 0);
  const totalVolumeCm3 = totalVolumeMm3 / 1000;
  return {
    fanCount: counts.fans,
    magnetCount: counts.magnets,
    coverCount: counts.magnets,
    screwCount: counts.fasteners,
    springArmCount: counts.springArms,
    futureCount: counts.futureOpenings,
    moduleCount: input.solution.layout?.moduleCount ?? 0,
    uniquePartCount: input.parts.length,
    totalVolumeCm3,
    massGrams: totalVolumeCm3 * ESTIMATE_DENSITY_G_PER_CM3,
  };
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
  );
  if (s.futureCount > 0) lines.push('- ' + t('bom.fansFuture', { count: s.futureCount }));
  if (usesMagnets(config)) {
    lines.push(
      '- ' +
        t('bom.magnets', {
          count: s.magnetCount,
          d: n(config.attachment.magnetDiameterMm),
          t: n(config.attachment.magnetThicknessMm),
        }),
    );
  }
  const method = config.fanMounting.method;
  if (method === 'screws') {
    lines.push(
      '- ' +
        t('bom.screws', {
          count: s.screwCount,
          head: n(config.design.screwHeadDiameterMm),
          shank: n(config.design.screwShankDiameterMm),
          len: n(config.design.screwLengthMm, 1),
          engage: n(solution.screw.engagementIntoFanMm, 1),
        }),
    );
  } else if (method === 'rubber') {
    lines.push(
      '- ' +
        t('bom.rubberPins', {
          count: s.screwCount,
          hole: n(config.fanMounting.rubberHoleDiameterMm),
          neck: n(config.fanMounting.rubberNeckLengthMm),
        }),
    );
  } else {
    lines.push('- ' + t('bom.clipsNote'));
  }
  if (usesSprings(config) && config.compliant.padRecess)
    lines.push('- ' + t('bom.siliconePads', { count: s.springArmCount }));
  if (config.cable.mode === 'tie-points') lines.push('- ' + t('bom.cableTies'));
  if (config.accessories.sensorHolder)
    lines.push('- ' + t('bom.sensorProbe', { d: n(config.accessories.sensorDiameterMm) }));
  lines.push('');
  if (usesMagnets(config)) lines.push(t('bom.section.consumables'), '- ' + t('bom.adhesive'), '');
  lines.push(t('bom.section.printed'));
  for (const p of parts)
    lines.push('- ' + t('bom.printedPart', { count: p.quantity, file: p.fileName }));
  if (usesSprings(config)) lines.push('- ' + t('bom.springs', { count: s.springArmCount }));
  if (usesMagnets(config)) lines.push('- ' + t('bom.noCoverNote'));
  lines.push('');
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

interface InstructionStep {
  title: MessageKey;
  paragraphs: Array<{
    key: MessageKey;
    params?: Record<string, string | number>;
    strong?: boolean;
  }>;
}

/** The steps that apply to this configuration, in order. Exported for tests. */
export function instructionSteps(input: PackageInput): InstructionStep[] {
  const { config, solution } = input;
  const n = (v: number, d = 2): string => formatNumber(v, input.language, d);
  const s = summarize(input);
  const steps: InstructionStep[] = [];
  steps.push({
    title: 'instr.step.calibration.title',
    paragraphs: [{ key: 'instr.step.calibration.text' }],
  });
  const print: InstructionStep['paragraphs'] = [
    { key: 'instr.step.print.text', params: { nozzle: n(config.printer.nozzleDiameterMm) } },
  ];
  if (usesSideMagnets(config) && !config.design.teardropPockets)
    print.push({ key: 'instr.step.print.noTeardrop', strong: true });
  steps.push({ title: 'instr.step.print.title', paragraphs: print });
  if (usesMagnets(config)) {
    steps.push({
      title: 'instr.step.magnets.title',
      paragraphs: [{ key: 'instr.step.magnets.text' }],
    });
    steps.push({
      title: 'instr.step.covers.title',
      paragraphs: [{ key: 'instr.step.covers.text' }],
    });
  }
  const m = config.fanMounting.method;
  const fanKey: MessageKey =
    m === 'screws'
      ? config.fans.placement === 'under-plate'
        ? 'instr.step.fans.screwsUnder'
        : 'instr.step.fans.screwsInline'
      : m === 'rubber'
        ? 'instr.step.fans.rubber'
        : 'instr.step.fans.clips';
  steps.push({
    title: 'instr.step.fans.title',
    paragraphs: [
      {
        key: fanKey,
        params: {
          head: n(config.design.screwHeadDiameterMm),
          len: n(config.design.screwLengthMm, 1),
        },
      },
    ],
  });
  const install: InstructionStep['paragraphs'] = [{ key: 'instr.install.order' }];
  install.push({
    key:
      config.connectors.enabled && s.moduleCount > 1
        ? 'instr.install.connectors'
        : 'instr.install.noConnectors',
  });
  if (usesSideMagnets(config)) install.push({ key: 'instr.install.magnetSide' });
  if (usesUpMagnets(config)) install.push({ key: 'instr.install.magnetUp' });
  if (usesSprings(config)) {
    install.push({
      key: 'instr.install.press',
      params: { force: n(springEstimate(config).atPreload.forceN, 1) },
    });
  }
  if (config.cable.mode !== 'none') install.push({ key: 'instr.install.cable' });
  if (s.futureCount > 0) install.push({ key: 'instr.install.future' });
  const hint = solution.heightHint;
  if (hint && hint.protrusionMm > 0)
    install.push({
      key: 'instr.install.height',
      params: { amount: n(hint.protrusionMm, 1) },
      strong: true,
    });
  steps.push({ title: 'instr.step.install.title', paragraphs: install });
  steps.push({ title: 'instr.step.test.title', paragraphs: [{ key: 'instr.step.test.text' }] });
  steps.push({ title: 'instr.step.safety.title', paragraphs: [{ key: 'instr.step.safety.text' }] });
  return steps;
}

export function buildInstructionsHtml(input: PackageInput): string {
  const { config, solution, language: L } = input;
  const t = (key: MessageKey, params?: Record<string, string | number>): string =>
    escapeHtml(translate(L, key, params));
  const n = (v: number, digits = 2): string => formatNumber(v, L, digits);
  const s = summarize(input);
  const mountKey = `instr.mount.${config.attachment.method}` as MessageKey;
  const mounting = translate(L, mountKey, {
    count: s.magnetCount,
    d: n(config.attachment.magnetDiameterMm),
    t: n(config.attachment.magnetThicknessMm),
  });
  const body = instructionSteps(input)
    .map((step) => {
      const paras = step.paragraphs
        .map((p) =>
          p.strong
            ? `<p><strong>${t(p.key, p.params)}</strong></p>`
            : `<p>${t(p.key, p.params)}</p>`,
        )
        .join('');
      return `<li><h2>${t(step.title)}</h2>${paras}</li>`;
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
<p>${escapeHtml(translate(L, 'instr.intro', { fans: s.fanCount, size: solution.fan.sizeMm, modules: s.moduleCount, mounting }))}</p>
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
