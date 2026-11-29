import type { Diagnostic } from '../domain/diagnostics';
import { diagnosticMessage, translate, type Language } from '../i18n';

interface Props {
  diagnostics: readonly Diagnostic[];
  language: Language;
  /** Optional action for the "use suggested fan" diagnostic. */
  onApplyFan?: (sizeMm: number) => void;
}

/** Severity is shown as a text label and an icon shape, never by color alone. */
export function DiagnosticList({ diagnostics, language, onApplyFan }: Props) {
  const visible = diagnostics.filter(
    (d) => d.severity !== 'info' || d.code === 'fan.suggestAlternative',
  );
  if (visible.length === 0) return null;
  return (
    <ul className="diagnostics" aria-label={translate(language, 'section.notices')}>
      {visible.map((d, index) => (
        <li
          key={`${d.code}-${d.parameter ?? ''}-${d.feature ?? ''}-${index}`}
          className={`diag diag-${d.severity}`}
        >
          <span className="diag-badge">{translate(language, `diag.severity.${d.severity}`)}</span>{' '}
          <span>{diagnosticMessage(language, d)}</span>
          {d.code === 'fan.suggestAlternative' &&
          onApplyFan &&
          typeof d.params?.['suggested'] === 'number' ? (
            <>
              {' '}
              <button
                type="button"
                className="link-button"
                onClick={() => onApplyFan(d.params!['suggested'] as number)}
              >
                {translate(language, 'actions.apply')}
              </button>
            </>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
