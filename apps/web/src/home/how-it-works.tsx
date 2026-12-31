import { HOW } from "../content/strings";

export function HowItWorks() {
  return (
    <section className="how">
      <h2>{HOW.title}</h2>
      <ol>
        {HOW.steps.map(({ title, detail }) => (
          <li key={title}>
            <h3>{title}</h3>
            <p>{detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
