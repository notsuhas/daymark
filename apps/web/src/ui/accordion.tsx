import type { ReactNode } from "react";

import { ChevronIcon } from "./icons";

interface IAccordion {
  items: readonly { title: string; body: ReactNode }[];
}

/** Rows that fold open without any script. */
export function Accordion(props: IAccordion) {
  return (
    <div className="ui-accordion">
      {props.items.map(({ title, body }) => (
        <details key={title} className="ui-accordion-item">
          <summary className="ui-accordion-trigger">
            <h3 className="ui-accordion-header">{title}</h3>
            <ChevronIcon />
          </summary>
          <div className="ui-accordion-body">{body}</div>
        </details>
      ))}
    </div>
  );
}
