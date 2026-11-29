import { useState } from 'react';
import type { GeneratorConfig } from '../config/types';
import { buildZip } from '../export/package';
import { downloadBytes } from '../lib/download';
import { translate, type Language, type MessageKey } from '../i18n';
import type { ResultMessage } from '../workers/protocol';

interface Props {
  language: Language;
  result: ResultMessage | null;
  /** Reason why downloads are disabled, or null when they are allowed. */
  disabledReason: 'stale' | 'invalid' | 'generating' | 'noResult' | 'exportInvalid' | null;
  config: GeneratorConfig | null;
}

export function DownloadPanel({ language, result, disabledReason, config }: Props) {
  const t = (key: MessageKey, params?: Record<string, string | number>) =>
    translate(language, key, params);
  const [zipError, setZipError] = useState(false);
  const disabled = disabledReason !== null || !result || !config;

  const partLabel = (kind: 'module' | 'cover' | 'calibration') =>
    kind === 'module'
      ? t('downloads.part.module')
      : kind === 'cover'
        ? t('downloads.part.cover')
        : t('downloads.part.calibration');

  const row = (part: ResultMessage['parts'][number]) => (
    <li key={part.fileName} className="download-row">
      <span>
        {partLabel(part.kind)}: <code>{part.fileName}</code>{' '}
        {part.kind !== 'calibration' ? (
          <span className="qty">{t('downloads.quantity', { count: part.quantity })}</span>
        ) : null}
      </span>
      <button
        type="button"
        disabled={disabled}
        onClick={() =>
          downloadBytes(part.fileName, part.stl as Uint8Array<ArrayBuffer>, 'model/stl')
        }
      >
        {t('downloads.stl')}
      </button>
    </li>
  );

  return (
    <div className="downloads">
      {disabled ? (
        <p className="notice" role="status">
          {t('downloads.disabled', {
            reason: t(`downloads.reason.${disabledReason ?? 'noResult'}` as MessageKey),
          })}
        </p>
      ) : null}
      <button
        type="button"
        className="primary"
        disabled={disabled}
        onClick={() => {
          if (!result || !config) return;
          try {
            const bytes = buildZip({
              config,
              solution: result.solution,
              parts: result.parts,
              calibration: result.calibration,
              generator: result.generator,
              language,
            });
            setZipError(false);
            downloadBytes('radiator-fan-package.zip', bytes, 'application/zip');
          } catch {
            setZipError(true);
          }
        }}
      >
        {t('downloads.zip')}
      </button>
      {zipError ? (
        <p className="notice" role="alert">
          {t('downloads.zipFailed')}
        </p>
      ) : null}
      <ul className="download-list">
        {result?.parts.map(row)}
        {result?.calibration.map(row)}
      </ul>
      <p className="hint">{t('downloads.unitsNote')}</p>
    </div>
  );
}
