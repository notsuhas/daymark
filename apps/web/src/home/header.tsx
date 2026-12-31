import { DEPLOYMENT } from "../../site.config";
import { SITE } from "../content";
import { GitHubIcon } from "../ui/icons";

export function Header() {
  return (
    <header className="header">
      <a className="wordmark" href="/">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <rect x="1" y="4" width="4" height="12" rx="2" />
          <rect className="wordmark-today" x="8" y="1" width="4" height="18" rx="2" />
          <rect className="wordmark-ahead" x="15" y="4" width="4" height="12" rx="2" />
        </svg>
        {SITE.name}
      </a>
      <a className="source-link" href={DEPLOYMENT.repo}>
        <GitHubIcon />
        {SITE.code}
      </a>
    </header>
  );
}
