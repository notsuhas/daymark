import type { ReactNode } from "react";

import type { IGuidePart, TGuideSlot } from "../content";

/** Shows **words** as the name of something to look for on the phone. */
export function RichText(props: { text: string }) {
  return props.text
    .split("**")
    .map((part, at) => (at % 2 ? <strong key={`${at}-${part}`}>{part}</strong> : part));
}

interface IGuideParts {
  parts: readonly IGuidePart[];
  /** The number of the first part, when they continue a list. Left out, parts aren't numbered. */
  firstNumber?: number;
  /** What goes under the steps that ask for it. */
  slots: Partial<Record<TGuideSlot, ReactNode>>;
}

export function GuideParts(props: IGuideParts) {
  const { parts, firstNumber, slots } = props;

  return parts.map(({ title, steps, warning, note }, at) => (
    <section key={title} className="part">
      <h3>
        {firstNumber !== undefined && <span className="part-number">{firstNumber + at}</span>}
        {title}
      </h3>
      <div className="part-body">
        <div className="guide-box">
          <ol>
            {steps.map(({ text, slot }) => (
              <li key={text}>
                <RichText text={text} />
                {slot && slots[slot]}
              </li>
            ))}
          </ol>
          {warning && (
            <div className="guide-warning">
              <strong>{warning.title}</strong>
              <p>{warning.text}</p>
            </div>
          )}
        </div>
        {note && (
          <p className="guide-note">
            <RichText text={note} />
          </p>
        )}
      </div>
    </section>
  ));
}
