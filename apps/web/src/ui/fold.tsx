import { useState, type ReactNode } from "react";

import { ChevronIcon } from "./icons";

interface IFold {
  title: string;
  /** What's chosen inside, so it doesn't have to be opened to check. */
  value?: string | undefined;
  /** Whether it starts open. */
  isOpen?: boolean;
  children: ReactNode;
}

/** Settings most people can leave alone. */
export function Fold(props: IFold) {
  const { title, value, isOpen = false, children } = props;
  // It only starts that way. After that, the browser follows the person.
  const [startsOpen] = useState(isOpen);

  return (
    <details className="ui-accordion-item ui-fold" open={startsOpen}>
      <summary className="ui-accordion-trigger">
        <h4 className="ui-accordion-header">{title}</h4>
        <span className="ui-fold-value">{value}</span>
        <ChevronIcon />
      </summary>
      <div className="ui-fold-body">{children}</div>
    </details>
  );
}
