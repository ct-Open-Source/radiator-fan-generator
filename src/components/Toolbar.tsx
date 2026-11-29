import { useRef, useState } from 'react';
import { buildShareUrl } from '../config/persistence';
import type { GeneratorConfig } from '../config/types';
import { parseConfigJson } from '../config/validate';
import { LIMITS } from '../domain/constants';
import type { Diagnostic } from '../domain/diagnostics';
import { LANGUAGES, diagnosticMessage, translate, type Language, type MessageKey } from '../i18n';
import { downloadText } from '../lib/download';

interface Props {
  language: Language;
  onLanguage: (language: Language) => void;
  config: GeneratorConfig;
  /** Validated configuration; export/share are only offered for a valid one. */
  validated: GeneratorConfig | null;
  onImport: (config: GeneratorConfig) => void;
  onReset: () => void;
  onClearStored: () => boolean;
}

export function Toolbar({
  language,
  onLanguage,
  validated,
  onImport,
  onReset,
  onClearStored,
}: Props) {
  const t = (key: MessageKey) => translate(language, key);
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  const importFile = async (file: File) => {
    if (file.size > LIMITS.maxConfigBytes) {
      setMessage(
        `${t('actions.importFailed')} ${diagnosticMessage(language, { code: 'input.tooLarge', severity: 'error', category: 'input' })}`,
      );
      return;
    }
    const result = parseConfigJson(await file.text());
    if (result.config) {
      onImport(result.config);
      setMessage(t('actions.imported'));
    } else {
      const errors: Diagnostic[] = result.diagnostics.filter((d) => d.severity === 'error');
      setMessage(
        `${t('actions.importFailed')} ${errors.map((d) => `${d.parameter ? d.parameter + ': ' : ''}${diagnosticMessage(language, d)}`).join(' ')}`,
      );
    }
  };

  return (
    <div className="toolbar">
      <label className="inline">
        {t('app.language')}{' '}
        <select value={language} onChange={(e) => onLanguage(e.target.value as Language)}>
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {l === 'en' ? 'English' : 'Deutsch'}
            </option>
          ))}
        </select>
      </label>
      <button type="button" onClick={onReset}>
        {t('actions.reset')}
      </button>
      <button
        type="button"
        disabled={!validated}
        onClick={() =>
          validated &&
          downloadText(
            'radiator-fan-config.json',
            JSON.stringify(validated, null, 2) + '\n',
            'application/json',
          )
        }
      >
        {t('actions.exportJson')}
      </button>
      <button type="button" onClick={() => fileRef.current?.click()}>
        {t('actions.importJson')}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        data-testid="import-input"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void importFile(file);
        }}
      />
      <button
        type="button"
        disabled={!validated}
        onClick={async () => {
          if (!validated) return;
          const url = buildShareUrl(window.location.href, validated);
          window.history.replaceState(null, '', url);
          try {
            await navigator.clipboard.writeText(url);
            setMessage(t('actions.linkCopied'));
          } catch {
            setMessage(t('actions.linkCopyFailed'));
          }
        }}
      >
        {t('actions.copyLink')}
      </button>
      <button
        type="button"
        onClick={() => {
          setMessage(onClearStored() ? t('actions.clearedStored') : t('actions.clearedStored'));
        }}
      >
        {t('actions.clearStored')}
      </button>
      <p className="toolbar-message" role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
