/**
 * Structured diagnostics. Domain and geometry code never throws for expected,
 * user-correctable problems; it returns diagnostics that name the affected
 * parameter/feature so the UI can show a translated, actionable message.
 */
export type Severity = 'error' | 'warning' | 'info';

export type DiagnosticCategory =
  | 'input' // invalid user input
  | 'unsupported' // valid inputs, unsupported combination
  | 'layout' // no valid layout
  | 'geometry' // kernel failure / invalid solid
  | 'export' // STL/ZIP failure
  | 'browser'; // missing browser capability

export interface Diagnostic {
  /** Stable machine-readable code, also the i18n key suffix: `diag.<code>`. */
  code: string;
  severity: Severity;
  category: DiagnosticCategory;
  /** Config path of the affected parameter, e.g. `radiator.openingDepthMm`. */
  parameter?: string;
  /** Affected feature or part, e.g. `module-1` or `magnet-pocket`. */
  feature?: string;
  /** Values interpolated into the translated message. */
  params?: Record<string, string | number>;
}

export function diag(
  code: string,
  severity: Severity,
  category: DiagnosticCategory,
  extra: Partial<Omit<Diagnostic, 'code' | 'severity' | 'category'>> = {},
): Diagnostic {
  return { code, severity, category, ...extra };
}

export function hasErrors(diagnostics: readonly Diagnostic[]): boolean {
  return diagnostics.some((d) => d.severity === 'error');
}
