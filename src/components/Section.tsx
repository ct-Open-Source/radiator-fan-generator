import type { ReactNode } from 'react';

/** Native <details>: keyboard accessible and announced correctly by assistive technology. */
export function Section(props: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
  id?: string;
}) {
  return (
    <details className="section" open={props.defaultOpen} id={props.id}>
      <summary>{props.title}</summary>
      <div className="section-body">{props.children}</div>
    </details>
  );
}
