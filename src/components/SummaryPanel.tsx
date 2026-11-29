import { formatNumber, translate, type Language, type MessageKey } from '../i18n';
import { countParts } from '../solver/counts';
import { usesMagnets, usesSprings } from '../solver/derived';
import { summarize } from '../export/package';
import type { ResultMessage } from '../workers/protocol';
import type { Solution } from '../solver/solve';

interface Props {
  language: Language;
  /** Instant main-thread solution for the CURRENT valid configuration. */
  solution: Solution | null;
  /** Latest worker result (may be outdated; used only for geometry-derived numbers). */
  result: ResultMessage | null;
  stale: boolean;
  selectedModule: number | null;
}

/** Text summary: also the complete fallback when the 3D view is unavailable. */
export function SummaryPanel({ language, solution, result, stale, selectedModule }: Props) {
  const t = (key: MessageKey, params?: Record<string, string | number>) =>
    translate(language, key, params);
  const n = (v: number, d = 2) => formatNumber(v, language, d);
  const shown = stale ? (result?.solution ?? null) : (solution ?? result?.solution ?? null);
  if (!shown || !shown.layout) return <p className="hint">{t('summary.noResult')}</p>;
  const layout = shown.layout;
  const config = shown.config;
  const parts = result?.parts ?? [];
  const sums = summarize({ solution: shown, parts });
  const counts = countParts(config, layout);
  const biggest = parts
    .filter((p) => p.kind === 'module')
    .map(
      (p) =>
        [
          p.bbox.max[0] - p.bbox.min[0],
          p.bbox.max[1] - p.bbox.min[1],
          p.bbox.max[2] - p.bbox.min[2],
        ] as const,
    )
    .sort((a, b) => b[0] - a[0])[0];
  const selected =
    selectedModule !== null ? layout.modules.find((m) => m.index === selectedModule) : undefined;
  const hint = shown.heightHint;
  const rows: Array<[string, string]> = [
    [t('summary.fanCount'), String(layout.fanCount)],
    [t('summary.maxFans'), String(layout.maxFanCount)],
    [t('summary.placement'), t(`summary.placement.${config.fans.placement}` as MessageKey)],
    [t('summary.pitch'), `${n(layout.pitchMm)} ${t('unit.mm')}`],
    [t('summary.gaps'), `${n(layout.minGapMm)} / ${n(layout.maxGapMm)} ${t('unit.mm')}`],
    [t('summary.modules'), String(layout.moduleCount)],
    [t('summary.uniqueParts'), String(parts.length || '–')],
    [
      t('summary.maxPartSize'),
      biggest
        ? `${n(biggest[0], 1)} × ${n(biggest[1], 1)} × ${n(biggest[2], 1)} ${t('unit.mm')}`
        : '–',
    ],
    [t('summary.assemblyHeight'), `${n(shown.assemblyHeightMm)} ${t('unit.mm')}`],
    [t('summary.sites'), String(counts.sites)],
  ];
  if (hint) {
    rows.push([
      t('summary.heightHint'),
      hint.protrusionMm > 1e-6
        ? t('summary.heightSticksOut', {
            amount: n(hint.protrusionMm, 1),
            assembly: n(hint.assemblyMm, 1),
            available: n(hint.availableMm, 1),
          })
        : t('summary.heightFits', {
            assembly: n(hint.assemblyMm, 1),
            available: n(hint.availableMm, 1),
          }),
    ]);
  }
  if (usesMagnets(config)) {
    rows.push(
      [t('summary.magnetsTotal'), String(sums.magnetCount)],
      [t('summary.coversTotal'), String(sums.coverCount)],
      [
        t('summary.magnetLimits'),
        t('summary.magnetLimitsValue', {
          d: n(Math.max(0, Math.floor(shown.magnetLimits.maxDiameterMm * 10) / 10)),
          t: n(Math.max(0, Math.floor(shown.magnetLimits.maxThicknessMm * 10) / 10)),
        }),
      ],
    );
  }
  if (usesSprings(config)) rows.push([t('summary.springArms'), String(counts.springArms)]);
  if (counts.futureOpenings > 0)
    rows.push([t('summary.futureOpenings'), String(counts.futureOpenings)]);
  if (parts.length) {
    rows.push(
      [t('summary.volume'), `${n(sums.totalVolumeCm3, 1)} cm³`],
      [t('summary.mass'), `${n(sums.massGrams, 0)} g`],
    );
  }
  return (
    <div className="summary">
      <dl className="summary-grid">
        {rows.map(([label, value]) => (
          <div key={label} className="summary-row">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {parts.length ? <p className="hint">{t('summary.massNote')}</p> : null}
      {selected ? (
        <p className="selected-module" aria-live="polite">
          <strong>{t('summary.selectedModule')}:</strong>{' '}
          {t('summary.moduleInfo', {
            index: selected.index + 1,
            fans: selected.fanCount,
            length: n(selected.lengthMm, 1),
            magnets: selected.sitesLocalXMm.length * 2,
          })}
        </p>
      ) : null}
      {result ? (
        <p className="hint">{t('summary.generation', { ms: Math.round(result.durationMs) })}</p>
      ) : null}
    </div>
  );
}
