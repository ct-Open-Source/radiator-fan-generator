import { useMemo } from 'react';
import type { ConfigApi } from '../state/useConfig';
import type { Diagnostic } from '../domain/diagnostics';
import { FAN_CATALOG } from '../domain/fans';
import { en } from '../i18n/en';
import {
  diagnosticMessage,
  formatNumber,
  translate,
  type Language,
  type MessageKey,
} from '../i18n';
import { usesMagnets, usesSprings, usesUpMagnets } from '../solver/derived';
import { clipEstimate } from '../solver/compliant';
import type { Solution } from '../solver/solve';
import { MeasurementDiagrams } from './Diagrams';
import { NumberField } from './NumberField';
import { Section } from './Section';

interface Props {
  api: ConfigApi;
  language: Language;
  /** Main-thread solution for the current valid configuration (instant feedback). */
  solution: Solution | null;
  /** All diagnostics that can be attached to a field via `parameter`. */
  diagnostics: readonly Diagnostic[];
}

const messageKeys = new Set(Object.keys(en));

/** `compliant.preloadMm` -> `field.compliant.preloadMm`, falling back to `field.preloadMm`. */
function labelKeyFor(path: string): MessageKey {
  const parts = path.split('.');
  const name = parts[parts.length - 1]!;
  const group = parts.slice(0, -1).join('.').replace('fans.custom', 'customFan');
  const specific = `field.${group}.${name}`;
  if (messageKeys.has(specific)) return specific as MessageKey;
  return `field.${name}` as MessageKey;
}

function getIn(source: unknown, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>((acc, part) => (acc as Record<string, unknown> | undefined)?.[part], source);
}

export function ConfigForm({ api, language, solution, diagnostics }: Props) {
  const { draft, setPath } = api;
  const t = (key: MessageKey, params?: Record<string, string | number>) =>
    translate(language, key, params);
  const n = (v: number) => formatNumber(v, language);
  const cfg = draft;

  // The validator reports list items as `a.b[0].c`; the form addresses them as `a.b.0.c`.
  const errorsFor = (path: string): string[] => {
    const bracket = path.replace(/\.(\d+)(?=\.|$)/g, '[$1]');
    return diagnostics
      .filter((d) => d.parameter === bracket && d.severity === 'error')
      .map((d) => diagnosticMessage(language, d));
  };

  const num = (
    path: string,
    opts: { unit?: string | null; hint?: string; integer?: boolean; labelKey?: MessageKey } = {},
  ) => (
    <NumberField
      key={path}
      path={path}
      label={t(opts.labelKey ?? labelKeyFor(path))}
      hint={opts.hint}
      unit={opts.unit === null ? undefined : (opts.unit ?? t('unit.mm'))}
      value={getIn(cfg, path) as number}
      language={language}
      integer={opts.integer}
      invalidNumberMessage={t('field.invalidNumber')}
      errors={errorsFor(path)}
      onChange={(value) => setPath(path, value)}
    />
  );

  const select = (
    path: string,
    options: ReadonlyArray<[string, MessageKey]>,
    label: MessageKey,
    hint?: string,
  ) => (
    <div className="field" key={path}>
      <label htmlFor={`field-${path}`}>{t(label)}</label>
      <select
        id={`field-${path}`}
        value={String(getIn(cfg, path))}
        onChange={(e) => setPath(path, e.target.value)}
      >
        {options.map(([value, key]) => (
          <option key={value} value={value}>
            {t(key)}
          </option>
        ))}
      </select>
      {hint ? <p className="hint">{hint}</p> : null}
    </div>
  );

  const check = (path: string, label: MessageKey) => (
    <label className="check" key={path}>
      <input
        type="checkbox"
        checked={Boolean(getIn(cfg, path))}
        onChange={(e) => setPath(path, e.target.checked)}
      />
      <span>{t(label)}</span>
    </label>
  );

  const limits = solution?.magnetLimits;
  const magnetHint = (kind: 'diameter' | 'thickness') => {
    if (!limits) return undefined;
    const max = kind === 'diameter' ? limits.maxDiameterMm : limits.maxThicknessMm;
    return t(kind === 'diameter' ? 'field.magnetDiameterMm.hint' : 'field.magnetThicknessMm.hint', {
      max: n(Math.max(0, Math.floor(max * 10) / 10)),
    });
  };

  const magnets = usesMagnets(cfg);
  const springs = usesSprings(cfg);
  const heightKnown = cfg.radiator.availableHeightMm !== null;
  const fanMethod = cfg.fanMounting.method;
  const mode = cfg.fans.populationMode;
  const estimate = solution?.springEstimate;
  const clip = useMemo(() => (fanMethod === 'clips' ? clipEstimate(cfg) : null), [fanMethod, cfg]);

  const designFields = [
    'design.plateThicknessMm',
    'design.wallThicknessMm',
    'design.fanClearancePerSideMm',
    'design.cornerRadiusMm',
    'design.edgeChamferMm',
    ...(magnets
      ? [
          'design.magnetPocketDiametralClearanceMm',
          'design.magnetPocketAxialClearanceMm',
          'design.coverThicknessMm',
          'design.coverDiametralClearanceMm',
          'design.bondingSurfaceWidthMm',
          'design.minBackingThicknessMm',
        ]
      : []),
  ];

  return (
    <form className="config" onSubmit={(e) => e.preventDefault()} noValidate>
      <Section title={t('diagram.title')}>
        <MeasurementDiagrams language={language} />
      </Section>

      <Section title={t('section.radiator')} defaultOpen>
        {num('radiator.openingDepthMm', { hint: t('field.openingDepthMm.hint') })}
        {num('radiator.coverageWidthMm', { hint: t('field.coverageWidthMm.hint') })}
        <label className="check">
          <input
            type="checkbox"
            checked={heightKnown}
            onChange={(e) => setPath('radiator.availableHeightMm', e.target.checked ? 60 : null)}
          />
          <span>{t('field.heightKnown')}</span>
        </label>
        {heightKnown
          ? num('radiator.availableHeightMm', { hint: t('field.availableHeightMm.hint') })
          : null}
      </Section>

      <Section title={t('section.fans')} defaultOpen>
        <fieldset className="fan-picker">
          <legend>{t('field.fanSizeMm')}</legend>
          {FAN_CATALOG.map((fan) => {
            const option = solution?.fanOptions.find((o) => !o.custom && o.sizeMm === fan.sizeMm);
            const id = `fan-size-${fan.sizeMm}`;
            const reasons = option?.diagnostics.filter((d) => d.severity === 'error') ?? [];
            const recommended = solution?.recommendedFanSizeMm === fan.sizeMm;
            const status = !option
              ? ''
              : option.compatible
                ? t(recommended ? 'compat.fitsRecommended' : 'compat.fits', {
                    max: option.maxFanCount,
                  })
                : t('compat.noFit');
            return (
              <div className="fan-option" key={fan.sizeMm}>
                <input
                  type="radio"
                  name="fan-size"
                  id={id}
                  checked={cfg.fans.sizeMm === fan.sizeMm}
                  disabled={cfg.fans.custom.enabled}
                  aria-describedby={`${id}-info`}
                  onChange={() => setPath('fans.sizeMm', fan.sizeMm)}
                />
                <label htmlFor={id}>
                  <strong>{t('compat.sizeLabel', { size: fan.sizeMm })}</strong>{' '}
                  <span className={option?.compatible ? 'ok' : 'bad'}>
                    {option?.compatible ? '✓ ' : '✗ '}
                    {status}
                  </span>
                </label>
                <div id={`${id}-info`} className="fan-info">
                  {reasons.map((d, i) => (
                    <p key={i} className="hint">
                      {diagnosticMessage(language, d)}
                    </p>
                  ))}
                </div>
              </div>
            );
          })}
        </fieldset>
        <p className="hint">{t('notice.fanVariation')}</p>
        {check('fans.custom.enabled', 'field.customFan.enabled')}
        {cfg.fans.custom.enabled ? (
          <div className="subgroup">
            <p className="hint">{t('field.customFan.hint')}</p>
            {num('fans.custom.sizeMm')}
            {num('fans.custom.mountingHoleSpacingMm')}
            {num('fans.custom.mountingHoleDiameterMm')}
            {num('fans.custom.airflowOpeningDiameterMm')}
          </div>
        ) : null}
        {num('fans.thicknessMm', {
          hint: t('field.fanThicknessMm.hint'),
          labelKey: 'field.fanThicknessMm',
        })}
        {select(
          'fans.placement',
          [
            ['under-plate', 'field.placement.under-plate'],
            ['inline', 'field.placement.inline'],
          ],
          'field.placement',
          t('field.placement.hint'),
        )}
        {select(
          'fans.populationMode',
          [
            ['max', 'field.population.max'],
            ['count', 'field.population.count'],
            ['spacing', 'field.population.spacing'],
            ['material-saving', 'field.population.material-saving'],
          ],
          'field.populationMode',
        )}
        {mode !== 'max'
          ? num('fans.count', { unit: null, integer: true, labelKey: 'field.fanCount' })
          : null}
        {mode === 'spacing' ? num('fans.spacingMm', { labelKey: 'field.spacingMm' }) : null}
        {mode === 'count'
          ? select(
              'fans.emptySlots',
              [
                ['none', 'field.emptySlots.none'],
                ['closed', 'field.emptySlots.closed'],
                ['open', 'field.emptySlots.open'],
                ['future', 'field.emptySlots.future'],
              ],
              'field.emptySlots',
            )
          : null}
      </Section>

      <Section title={t('section.attachment')} defaultOpen>
        {select(
          'attachment.method',
          [
            ['magnet-side', 'field.method.magnet-side'],
            ['magnet-up', 'field.method.magnet-up'],
            ['magnet-side-up', 'field.method.magnet-side-up'],
            ['press-fit', 'field.method.press-fit'],
            ['magnet-side-press-fit', 'field.method.magnet-side-press-fit'],
          ],
          'field.method',
          usesUpMagnets(cfg) ? t('field.attachment.upHint') : undefined,
        )}
        {magnets ? num('attachment.magnetDiameterMm', { hint: magnetHint('diameter') }) : null}
        {magnets ? num('attachment.magnetThicknessMm', { hint: magnetHint('thickness') }) : null}
        {springs ? (
          <div className="subgroup">
            <h3>{t('field.section.press')}</h3>
            <p className="hint">{t('field.compliant.note')}</p>
            {num('compliant.preloadMm')}
            {num('compliant.travelMm')}
            {num('compliant.thicknessMm')}
            {num('compliant.armLengthMm')}
            {num('compliant.heightMm')}
            {num('compliant.padLengthMm')}
            {check('compliant.padRecess', 'field.compliant.padRecess')}
            {cfg.compliant.padRecess ? num('compliant.padRecessDepthMm') : null}
            {estimate ? (
              <p className="hint" data-testid="spring-estimate">
                {t('compliant.estimate', {
                  strain: n(estimate.atTravel.strainPercent),
                  force: n(estimate.atPreload.forceN),
                })}
              </p>
            ) : null}
          </div>
        ) : null}
        {num('radiator.installClearancePerSideMm', {
          hint: t('field.installClearancePerSideMm.hint'),
        })}
        {heightKnown
          ? num('radiator.heightClearanceMm', { hint: t('field.heightClearanceMm.hint') })
          : null}
      </Section>

      <Section title={t('section.fanMounting')} defaultOpen>
        {select(
          'fanMounting.method',
          [
            ['screws', 'field.method.screws'],
            ['rubber', 'field.method.rubber'],
            ['clips', 'field.method.clips'],
          ],
          'field.method',
        )}
        {fanMethod === 'screws' ? (
          <div className="subgroup">
            {num('design.screwHeadDiameterMm')}
            {num('design.screwShankDiameterMm')}
            {num('design.screwLengthMm')}
            {num('design.screwHoleClearanceMm')}
            {solution ? (
              <p className="hint">
                {t('screw.summary', {
                  head: n(cfg.design.screwHeadDiameterMm),
                  len: n(cfg.design.screwLengthMm),
                  engage: n(solution.screw.engagementIntoFanMm),
                })}
              </p>
            ) : null}
          </div>
        ) : null}
        {fanMethod === 'rubber' ? (
          <div className="subgroup">
            <h3>{t('field.section.rubber')}</h3>
            {num('fanMounting.rubberHoleDiameterMm')}
            {num('fanMounting.rubberNeckLengthMm')}
          </div>
        ) : null}
        {fanMethod === 'clips' ? (
          <div className="subgroup">
            <h3>{t('field.section.clips')}</h3>
            {num('fanMounting.clipArmThicknessMm')}
            {num('fanMounting.clipArmLengthMm')}
            {num('fanMounting.clipLipDepthMm')}
            {num('fanMounting.clipTravelMm')}
            {clip ? (
              <p className="hint">{t('clip.estimate', { strain: n(clip.strainPercent) })}</p>
            ) : null}
          </div>
        ) : null}
      </Section>

      <Section title={t('section.printer')} defaultOpen>
        {num('printer.buildPlateXMm')}
        {num('printer.buildPlateYMm')}
        {num('printer.maxPrintHeightZMm')}
        {num('printer.marginPerSideMm')}
        {num('printer.nozzleDiameterMm')}
      </Section>

      <Section title={t('section.optional')}>
        {check('connectors.enabled', 'field.connectors.enabled')}
        {cfg.connectors.enabled ? (
          <div className="subgroup">
            {num('connectors.clearancePerSideMm')}
            {num('connectors.thermalGapMm')}
            {num('connectors.tabLengthMm')}
            {num('connectors.tabRootWidthMm')}
            {num('connectors.tabTipWidthMm')}
          </div>
        ) : null}
        {select(
          'cable.mode',
          [
            ['none', 'field.cable.mode.none'],
            ['tie-points', 'field.cable.mode.tie-points'],
            ['guide', 'field.cable.mode.guide'],
          ],
          'field.cable.mode',
        )}
        {cfg.cable.mode !== 'none' ? (
          <div className="subgroup">
            {select(
              'cable.side',
              [
                ['plusY', 'field.cable.side.plusY'],
                ['minusY', 'field.cable.side.minusY'],
              ],
              'field.cable.side',
            )}
            {num('cable.cableWidthMm')}
            {cfg.cable.mode === 'guide' ? num('cable.guideHeightMm') : null}
          </div>
        ) : null}
        {check('accessories.sensorHolder', 'field.accessories.sensorHolder')}
        {cfg.accessories.sensorHolder ? num('accessories.sensorDiameterMm') : null}
      </Section>

      <Section title={t('section.advanced')}>
        <p className="hint">{t('field.advanced.note')}</p>
        {designFields.map((f) => num(f))}
        {check('design.teardropPockets', 'field.teardropPockets')}
        {magnets ? (
          <div className="field">
            <label className="check">
              <input
                type="checkbox"
                checked={cfg.attachment.magnetSitesPerModuleOverride === null}
                onChange={(e) =>
                  setPath('attachment.magnetSitesPerModuleOverride', e.target.checked ? null : 2)
                }
              />
              <span>{`${t('field.magnetSitesPerModuleOverride')}: ${t('field.automatic')}`}</span>
            </label>
            {cfg.attachment.magnetSitesPerModuleOverride !== null
              ? num('attachment.magnetSitesPerModuleOverride', { unit: null, integer: true })
              : null}
            <p className="hint">{t('field.magnetSitesPerModuleOverride.hint')}</p>
          </div>
        ) : null}
        <h3>{t('field.obstructions')}</h3>
        <p className="hint">{t('field.obstructions.hint')}</p>
        {cfg.radiator.obstructions.map((_, i) => (
          <div className="subgroup" key={i}>
            <h4>{t('field.obstruction.title', { index: i + 1 })}</h4>
            {(['xStartMm', 'widthMm', 'yStartMm', 'depthMm', 'zStartMm', 'heightMm'] as const).map(
              (f) =>
                num(`radiator.obstructions.${i}.${f}`, {
                  labelKey: `field.obstruction.${f}` as MessageKey,
                }),
            )}
            <button
              type="button"
              onClick={() =>
                setPath(
                  'radiator.obstructions',
                  cfg.radiator.obstructions.filter((__, j) => j !== i),
                )
              }
            >
              {t('field.obstruction.remove', { index: i + 1 })}
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={cfg.radiator.obstructions.length >= 8}
          onClick={() =>
            setPath('radiator.obstructions', [
              ...cfg.radiator.obstructions,
              { xStartMm: 100, widthMm: 20, yStartMm: 20, depthMm: 20, zStartMm: 0, heightMm: 40 },
            ])
          }
        >
          {t('field.obstruction.add')}
        </button>
      </Section>
    </form>
  );
}
