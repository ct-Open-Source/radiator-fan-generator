import type { ConfigApi } from '../state/useConfig';
import type { Diagnostic } from '../domain/diagnostics';
import { FAN_CATALOG } from '../domain/fans';
import {
  diagnosticMessage,
  formatNumber,
  translate,
  type Language,
  type MessageKey,
} from '../i18n';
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

export function ConfigForm({ api, language, solution, diagnostics }: Props) {
  const { draft, setField } = api;
  const t = (key: MessageKey, params?: Record<string, string | number>) =>
    translate(language, key, params);
  const n = (v: number) => formatNumber(v, language);

  const errorsFor = (path: string): string[] =>
    diagnostics
      .filter((d) => d.parameter === path && d.severity === 'error')
      .map((d) => diagnosticMessage(language, d));

  const num = <S extends keyof typeof draft, K extends keyof (typeof draft)[S]>(
    section: S,
    field: K,
    opts: { unit?: string | null; hint?: string; integer?: boolean; labelKey?: MessageKey } = {},
  ) => {
    const path = `${String(section)}.${String(field)}`;
    return (
      <NumberField
        key={path}
        path={path}
        label={t(opts.labelKey ?? (`field.${String(field)}` as MessageKey))}
        hint={opts.hint}
        unit={opts.unit === null ? undefined : (opts.unit ?? t('unit.mm'))}
        value={draft[section][field] as unknown as number}
        language={language}
        integer={opts.integer}
        invalidNumberMessage={t('field.invalidNumber')}
        errors={errorsFor(path)}
        onChange={(value) => setField(section as never, field as never, value as never)}
      />
    );
  };

  const hintKey = (field: string): string => t(`field.${field}.hint` as MessageKey);
  const limits = solution?.magnetLimits;
  const magnetHint = (kind: 'diameter' | 'thickness') => {
    if (!limits) return undefined;
    const max = kind === 'diameter' ? limits.maxDiameterMm : limits.maxThicknessMm;
    return t(kind === 'diameter' ? 'field.magnetDiameterMm.hint' : 'field.magnetThicknessMm.hint', {
      max: n(Math.max(0, Math.floor(max * 10) / 10)),
    });
  };

  const designFields = [
    'plateThicknessMm',
    'wallThicknessMm',
    'fanClearancePerSideMm',
    'magnetPocketDiametralClearanceMm',
    'magnetPocketAxialClearanceMm',
    'coverThicknessMm',
    'coverDiametralClearanceMm',
    'bondingSurfaceWidthMm',
    'minBackingThicknessMm',
    'screwPilotDiameterMm',
    'screwPadHeightMm',
    'screwTopSkinMm',
  ] as const;

  return (
    <form className="config" onSubmit={(e) => e.preventDefault()} noValidate>
      <Section title={t('diagram.title')}>
        <MeasurementDiagrams language={language} />
      </Section>

      <Section title={t('section.radiator')} defaultOpen>
        {num('radiator', 'openingDepthMm', { hint: hintKey('openingDepthMm') })}
        {num('radiator', 'coverageWidthMm', { hint: hintKey('coverageWidthMm') })}
        {num('radiator', 'availableHeightMm', { hint: hintKey('availableHeightMm') })}
      </Section>

      <Section title={t('section.fans')} defaultOpen>
        <fieldset className="fan-picker">
          <legend>{t('field.fanSizeMm')}</legend>
          {FAN_CATALOG.map((fan) => {
            const option = solution?.fanOptions.find((o) => o.sizeMm === fan.sizeMm);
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
                  checked={draft.fans.sizeMm === fan.sizeMm}
                  aria-describedby={`${id}-info`}
                  onChange={() => setField('fans', 'sizeMm', fan.sizeMm)}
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
        {num('fans', 'thicknessMm', {
          hint: hintKey('fanThicknessMm'),
          labelKey: 'field.fanThicknessMm',
        })}
        <div className="field">
          <label htmlFor="field-fans.populationMode">{t('field.populationMode')}</label>
          <select
            id="field-fans.populationMode"
            value={draft.fans.populationMode}
            onChange={(e) => setField('fans', 'populationMode', e.target.value as 'max' | 'count')}
          >
            <option value="max">{t('field.population.max')}</option>
            <option value="count">{t('field.population.count')}</option>
          </select>
        </div>
        {draft.fans.populationMode === 'count'
          ? num('fans', 'count', { unit: null, integer: true, labelKey: 'field.fanCount' })
          : null}
      </Section>

      <Section title={t('section.attachment')} defaultOpen>
        <div className="field">
          <label htmlFor="field-attachment.method">{t('field.method')}</label>
          <select
            id="field-attachment.method"
            value={draft.attachment.method}
            onChange={() => setField('attachment', 'method', 'magnet-side')}
          >
            <option value="magnet-side">{t('field.method.magnet-side')}</option>
          </select>
        </div>
        {num('attachment', 'magnetDiameterMm', { hint: magnetHint('diameter') })}
        {num('attachment', 'magnetThicknessMm', { hint: magnetHint('thickness') })}
        {num('radiator', 'installClearancePerSideMm', {
          hint: hintKey('installClearancePerSideMm'),
        })}
        {num('radiator', 'heightClearanceMm', { hint: hintKey('heightClearanceMm') })}
      </Section>

      <Section title={t('section.fanMounting')} defaultOpen>
        <div className="field">
          <label htmlFor="field-fanMounting.method">{t('field.method')}</label>
          <select
            id="field-fanMounting.method"
            value={draft.fanMounting.method}
            onChange={() => setField('fanMounting', 'method', 'screws')}
          >
            <option value="screws">{t('field.method.screws')}</option>
          </select>
        </div>
      </Section>

      <Section title={t('section.printer')} defaultOpen>
        {num('printer', 'buildPlateXMm')}
        {num('printer', 'buildPlateYMm')}
        {num('printer', 'maxPrintHeightZMm')}
        {num('printer', 'marginPerSideMm')}
        {num('printer', 'nozzleDiameterMm')}
      </Section>

      <Section title={t('section.advanced')}>
        <p className="hint">{t('field.advanced.note')}</p>
        {designFields.map((f) => num('design', f))}
        <label className="check">
          <input
            type="checkbox"
            checked={draft.design.teardropPockets}
            onChange={(e) => setField('design', 'teardropPockets', e.target.checked)}
          />
          <span>{t('field.teardropPockets')}</span>
        </label>
      </Section>
    </form>
  );
}
