import { WEEKS } from "../../content";

/** A whole life as dots, which fills in while the page scrolls. `weeks.css` draws and moves it. */
export function Weeks() {
  return (
    <section className="weeks">
      <div className="weeks-stage">
        <h2>{WEEKS.title}</h2>
        <div className="weeks-field" role="img" aria-label={WEEKS.field}>
          <span className="weeks-lived" />
        </div>
        <div className="weeks-facts">
          <p className="weeks-count" aria-hidden="true">
            <span className="weeks-age">{WEEKS.age} </span>
            <span className="weeks-week">
              {WEEKS.week} <b /> {WEEKS.of}
            </span>
          </p>
          <ul>
            {WEEKS.parts.map((part) => (
              <li key={part}>{part}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
