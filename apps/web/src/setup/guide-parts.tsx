import type { ReactNode } from "react";

import type { IGuidePart } from "../content/setup";

/** Shows **words** as the name of something to look for on the phone. */
function RichText(props: { text: string }) {
  return props.text
    .split("**")
    .map((part, at) => (at % 2 ? <strong key={`${at}-${part}`}>{part}</strong> : part));
}

interface IGuideParts {
  parts: readonly IGuidePart[];
  /** The number of the first part, when they continue a list. Left out, parts aren't numbered. */
  firstNumber?: number;
  /** Goes under the step that asks for the link. */
  link?: ReactNode;
}

export function GuideParts(props: IGuideParts) {
  const { parts, firstNumber, link } = props;

  return parts.map(({ title, steps, warning, note }, at) => (
    <section key={title} className="part">
      <h3>
        {firstNumber !== undefined && <span className="part-number">{firstNumber + at}</span>}
        {title}
      </h3>
      <div className="part-body">
        <div className="guide-box">
          <ol>
            {steps.map(({ text, hasLink }) => (
              <li key={text}>
                <RichText text={text} />
                {hasLink && link}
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
