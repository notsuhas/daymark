import { SITE } from "../content/strings";

export function Header() {
  return (
    <header className="header">
      <a className="wordmark" href="/">
        <svg viewBox="0 0 22 24" aria-hidden="true">
          <rect className="mark-lived" x="0" y="4" width="4" height="16" rx="2" />
          <rect className="mark-today" x="8" y="0" width="6" height="24" rx="3" />
          <rect className="mark-ahead" x="18" y="4" width="4" height="16" rx="2" />
        </svg>
        {SITE.name}
      </a>
      <nav aria-label={SITE.name}>
        <a href="#make">{SITE.nav.make}</a>
        <a href="#setup">{SITE.nav.setup}</a>
        <a href="#questions">{SITE.nav.questions}</a>
      </nav>
    </header>
  );
}
