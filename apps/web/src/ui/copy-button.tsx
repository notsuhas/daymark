import { useEffect, useState } from "react";

import { LINK } from "../content/strings";

const CONFIRMATION_TIME = 2000;

interface ICopyButton {
  text: string;
  isQuiet?: boolean;
}

export function CopyButton(props: ICopyButton) {
  const { text, isQuiet = false } = props;
  const [result, setResult] = useState<"copied" | "blocked">();

  useEffect(() => {
    if (result !== "copied") return;

    const timer = setTimeout(() => setResult(undefined), CONFIRMATION_TIME);

    return () => clearTimeout(timer);
  }, [result]);

  const copy = () => {
    navigator.clipboard.writeText(text).then(
      () => setResult("copied"),
      () => setResult("blocked"),
    );
  };

  return (
    <>
      <button type="button" className={isQuiet ? "button button-quiet" : "button"} onClick={copy}>
        <span aria-live="polite">{result === "copied" ? LINK.copied : LINK.copy}</span>
      </button>
      {result === "blocked" && (
        <p className="field-error" role="alert">
          {LINK.blocked}
        </p>
      )}
    </>
  );
}
