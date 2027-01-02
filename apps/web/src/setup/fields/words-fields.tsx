import { MAX_OWN_TEXT, type TParsedDesign } from "@daymark/core";

import { WORDING } from "../../content";
import type { IDraft } from "../../design/draft";
import type { TChange } from "../../design/use-draft";
import { Choice } from "../../ui/fields/choice";
import { TextField } from "../../ui/fields/text-field";
import { Toggle } from "../../ui/fields/toggle";

interface IWordsFields {
  draft: IDraft;
  result: TParsedDesign;
  /** The lock screen can leave too little room for a quote. */
  isQuoteShown: boolean;
  onChange: TChange;
}

export function WordsFields(props: IWordsFields) {
  const { draft, result, isQuoteShown, onChange } = props;
  const { quote } = draft;

  return (
    <>
      <Toggle
        label={WORDING.label}
        hint={WORDING.labelHint}
        isOn={draft.label === "1"}
        onChange={(isOn) => onChange({ label: isOn ? "1" : "0" })}
      />
      <Choice
        isWide
        label={WORDING.quote}
        value={quote}
        options={(["0", "1", "own"] as const).map((value) => ({
          value,
          label: WORDING.quotes[value],
        }))}
        onChange={(next) => onChange({ quote: next })}
      />
      {quote === "own" && (
        <TextField
          label={WORDING.note}
          placeholder={WORDING.notePlaceholder}
          maxLength={MAX_OWN_TEXT}
          value={draft.note}
          error={!result.ok && result.field === "note" ? result.message : undefined}
          onChange={(note) => onChange({ note })}
        />
      )}
      {quote !== "0" && (quote === "1" || !isQuoteShown) && (
        <p className="hint">{isQuoteShown ? WORDING.quoteHint : WORDING.quoteHidden}</p>
      )}
    </>
  );
}
