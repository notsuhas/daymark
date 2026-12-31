import { useEffect, useState } from "react";

import { LINK } from "../content/strings";
import { Button, type TButtonSize, type TButtonVariant } from "./button";
import { CheckIcon, CopyIcon } from "./icons";

const CONFIRMATION_TIME = 2000;

interface ICopyButton {
  text: string;
  variant?: TButtonVariant;
  size?: TButtonSize;
}

export function CopyButton(props: ICopyButton) {
  const { text, variant = "primary", size = "m" } = props;
  const [result, setResult] = useState<"copied" | "blocked">();
  const isCopied = result === "copied";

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
      <Button variant={variant} size={size} onClick={copy}>
        {/* Both labels share one cell, so the button is always as wide as the longer one. */}
        <span className="ui-copy" aria-live="polite">
          <span data-shown={!isCopied || undefined}>
            <CopyIcon />
            {LINK.copy}
          </span>
          <span data-shown={isCopied || undefined}>
            <CheckIcon />
            {LINK.copied}
          </span>
        </span>
      </Button>
      {result === "blocked" && (
        <p className="ui-note ui-note-error" role="alert">
          {LINK.blocked}
        </p>
      )}
    </>
  );
}
