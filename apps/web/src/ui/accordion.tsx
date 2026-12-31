import {
  Accordion as Root,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion";
import type { ReactNode } from "react";

import { ChevronIcon } from "./icons";

interface IAccordion {
  items: readonly { id?: string; title: string; body: ReactNode }[];
}

export function Accordion(props: IAccordion) {
  return (
    <Root className="ui-accordion" multiple hiddenUntilFound>
      {props.items.map(({ id, title, body }) => (
        <AccordionItem key={id ?? title} className="ui-accordion-item" value={id ?? title}>
          <AccordionHeader className="ui-accordion-header">
            <AccordionTrigger className="ui-accordion-trigger">
              {title}
              <ChevronIcon />
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel className="ui-accordion-panel">
            <div className="ui-accordion-body">{body}</div>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Root>
  );
}
