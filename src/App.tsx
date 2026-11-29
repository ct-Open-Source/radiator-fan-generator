import { lazy, Suspense, useMemo, useState } from 'react';
import { ConfigForm } from './components/ConfigForm';
import { DiagnosticList } from './components/DiagnosticList';
import { DownloadPanel } from './components/DownloadPanel';
import { SummaryPanel } from './components/SummaryPanel';
import { Toolbar } from './components/Toolbar';
// The 3D viewer (Three.js, ~0.7 MB) is loaded on demand so the form is interactive sooner.
const ViewerPanel = lazy(() =>
  import('./components/ViewerPanel').then((m) => ({ default: m.ViewerPanel })),
);
import type { Diagnostic } from './domain/diagnostics';
import { translate, type MessageKey } from './i18n';
import { solve } from './solver/solve';
import { readInitialConfig, useConfig, useLanguage } from './state/useConfig';
import { useGeneration } from './state/useGeneration';

const initial = readInitialConfig();

export function App() {
  const [language, setLanguage] = useLanguage();
  const api = useConfig(initial.config);
  const generation = useGeneration(api.validated, api.key);
  const [selectedModule, setSelectedModule] = useState<number | null>(null);
  const [viewerReason, setViewerReason] = useState<string | null>(null);
  const t = (key: MessageKey, params?: Record<string, string | number>) =>
    translate(language, key, params);

  // Same pure solver the worker runs: instant feedback while geometry is generated.
  const solution = useMemo(() => (api.validated ? solve(api.validated) : null), [api.validated]);

  const resultCurrent = generation.result !== null && generation.resultKey === api.key;
  const stale = generation.result !== null && !resultCurrent;

  const diagnostics: Diagnostic[] = useMemo(() => {
    const list: Diagnostic[] = [
      ...api.validation.diagnostics.filter((d) => d.severity === 'error'),
    ];
    if (solution) list.push(...solution.diagnostics);
    if (generation.result && resultCurrent) {
      list.push(...generation.result.diagnostics.filter((d) => d.code.startsWith('export.')));
    }
    list.push(...initial.notices);
    return list;
  }, [api.validation.diagnostics, solution, generation.result, resultCurrent]);

  const hasValidationErrors = api.validated === null;
  const generating = generation.phase === 'generating';
  const disabledReason = hasValidationErrors
    ? ('invalid' as const)
    : !generation.result
      ? generating
        ? ('generating' as const)
        : ('noResult' as const)
      : !resultCurrent
        ? generation.phase === 'generating'
          ? ('generating' as const)
          : ('stale' as const)
        : !generation.result.exportable
          ? ('exportInvalid' as const)
          : null;

  const statusText = hasValidationErrors
    ? t('status.invalid')
    : generation.workerCrashed
      ? t('status.workerCrashed')
      : generation.phase === 'generating'
        ? generation.stage
          ? t(`status.generatingStage.${generation.stage}` as MessageKey)
          : t('status.generating')
        : stale
          ? t('status.stale')
          : resultCurrent && generation.result?.exportable
            ? t('status.ready')
            : '';

  return (
    <>
      <a className="skip-link" href="#configuration">
        {t('app.skipToContent')}
      </a>
      <header className="app-header">
        <div>
          <h1>{t('app.title')}</h1>
          <p className="subtitle">{t('app.subtitle')}</p>
        </div>
        <Toolbar
          language={language}
          onLanguage={setLanguage}
          config={api.draft}
          validated={api.validated}
          onImport={api.replace}
          onReset={api.reset}
          onClearStored={api.clearStored}
        />
      </header>
      <p className="banner" role="note">
        {t('app.experimental')}
      </p>
      <main className="layout">
        <section
          id="configuration"
          className="panel config-panel"
          aria-label={t('section.radiator')}
        >
          <ConfigForm api={api} language={language} solution={solution} diagnostics={diagnostics} />
        </section>
        <div className="panel preview-panel">
          <h2>{t('section.preview')}</h2>
          <p className="status" role="status" aria-live="polite" data-testid="status">
            {statusText}
          </p>
          <Suspense fallback={<p className="hint">{t('status.generating')}</p>}>
            <ViewerPanel
              result={generation.result}
              stale={stale || hasValidationErrors}
              language={language}
              selectedModule={selectedModule}
              onSelectModule={setSelectedModule}
              onUnavailable={setViewerReason}
            />
          </Suspense>
          <DiagnosticList
            diagnostics={diagnostics}
            language={language}
            onApplyFan={(size) => api.setField('fans', 'sizeMm', size)}
          />
          <h2>{viewerReason ? t('summary.textFallbackTitle') : t('section.summary')}</h2>
          <SummaryPanel
            language={language}
            solution={solution}
            result={generation.result}
            stale={stale}
            selectedModule={selectedModule}
          />
          <h2>{t('section.downloads')}</h2>
          <DownloadPanel
            language={language}
            result={generation.result}
            disabledReason={disabledReason}
            config={api.validated}
          />
          <h2>{t('section.notices')}</h2>
          <ul className="notices">
            {(
              [
                'notice.material',
                'notice.magnets',
                'notice.calibration',
                'notice.passiveAirflow',
              ] as const
            ).map((key) => (
              <li key={key}>{t(key)}</li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
