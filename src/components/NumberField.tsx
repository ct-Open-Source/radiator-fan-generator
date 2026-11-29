import { useId, useState } from 'react';
import { formatNumber, parseDecimal, type Language } from '../i18n';

interface Props {
  /** Config path, used for stable ids (`field-radiator.openingDepthMm`). */
  path: string;
  label: string;
  hint?: string;
  unit?: string;
  value: number;
  language: Language;
  onChange: (value: number) => void;
  /** Translated error messages for this field (from validation/solver diagnostics). */
  errors?: string[];
  invalidNumberMessage: string;
  step?: number;
  integer?: boolean;
}

/**
 * Text input with decimal point OR comma. Keeps the user's draft text while typing,
 * commits every parseable value immediately (generation is debounced elsewhere), and
 * re-formats on blur. Errors are linked with aria-describedby, not only colored.
 */
export function NumberField(props: Props) {
  const {
    path,
    label,
    hint,
    unit,
    value,
    language,
    onChange,
    errors = [],
    invalidNumberMessage,
  } = props;
  const reactId = useId();
  const id = `field-${path}`;
  const hintId = `${reactId}-hint`;
  const errorId = `${reactId}-error`;
  const [text, setText] = useState(() => formatNumber(value, language));
  const [focused, setFocused] = useState(false);
  const [unparsable, setUnparsable] = useState(false);

  // Follow external changes (reset, import, language switch) unless the user is typing.
  // Derived-state pattern: adjust state during render instead of in an effect.
  const [seen, setSeen] = useState({ value, language });
  if (!focused && (seen.value !== value || seen.language !== language)) {
    setSeen({ value, language });
    setText(formatNumber(value, language));
    setUnparsable(false);
  }

  const messages = unparsable ? [invalidNumberMessage, ...errors] : errors;
  const describedBy = [hint ? hintId : null, messages.length ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field-control">
        <input
          id={id}
          type="text"
          inputMode={props.integer ? 'numeric' : 'decimal'}
          autoComplete="off"
          value={text}
          aria-invalid={messages.length > 0}
          aria-describedby={describedBy || undefined}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            const parsed = parseDecimal(text);
            if (parsed !== null) setText(formatNumber(parsed, language));
          }}
          onChange={(event) => {
            const next = event.target.value;
            setText(next);
            const parsed = parseDecimal(next);
            if (parsed === null) {
              setUnparsable(true);
              return;
            }
            setUnparsable(false);
            onChange(parsed);
          }}
        />
        {unit ? (
          <span className="unit" aria-hidden="true">
            {unit}
          </span>
        ) : null}
      </div>
      {hint ? (
        <p id={hintId} className="hint">
          {hint}
        </p>
      ) : null}
      {messages.length ? (
        <ul id={errorId} className="field-errors">
          {messages.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
