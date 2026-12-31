import { SITE } from "../content/strings";

export function Footer() {
  return (
    <footer className="footer">
      <span className="footer-marks" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <p className="footer-text">{SITE.footer}</p>
    </footer>
  );
}
