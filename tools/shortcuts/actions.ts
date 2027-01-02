// The actions of Apple's Shortcuts app, in the form its files store them.
import type { TPlist } from "./plist";

type TFields = Record<string, TPlist>;

/** The result of an earlier action, or a value the phone fills in. */
export type TReference = TFields;

const PLACEHOLDER = "\uFFFC";

export const CURRENT_DATE: TReference = { Type: "CurrentDate" };
export const REPEAT_ITEM: TReference = { Type: "Variable", VariableName: "Repeat Item" };

export const attachment = (reference: TReference): TPlist => ({
  WFSerializationType: "WFTextTokenAttachment",
  Value: reference,
});

/** Text with references in it, as in text`Bearer ${key}`. */
export function text(parts: TemplateStringsArray, ...references: TReference[]): TPlist {
  const attachments: TFields = {};
  let string = parts[0] ?? "";

  references.forEach((reference, index) => {
    attachments[`{${string.length}, 1}`] = reference;
    string += PLACEHOLDER + (parts[index + 1] ?? "");
  });

  return {
    WFSerializationType: "WFTextTokenString",
    Value: { string, attachmentsByRange: attachments },
  };
}

const ITEM_TYPES = { text: 0, number: 3 } as const;

interface IField {
  key: string;
  value: TPlist;
  type?: keyof typeof ITEM_TYPES;
}

const plain = (string: string): TPlist => ({
  WFSerializationType: "WFTextTokenString",
  Value: { string, attachmentsByRange: {} },
});

export const fields = (items: IField[]): TPlist => ({
  WFSerializationType: "WFDictionaryFieldValue",
  Value: {
    WFDictionaryFieldValueItems: items.map(({ key, value, type = "text" }) => ({
      WFItemType: ITEM_TYPES[type],
      WFKey: plain(key),
      WFValue: typeof value === "string" ? plain(value) : value,
    })),
  },
});

/** Collects actions in order. IDs come from the name and position, so a rebuild changes nothing. */
export class Actions {
  readonly list: TPlist[] = [];
  #ids = 0;

  constructor(private readonly name: string) {}

  id(): string {
    this.#ids += 1;
    const hash = new Bun.CryptoHasher("sha256").update(`${this.name}:${this.#ids}`).digest("hex");

    return [hash.slice(0, 8), hash.slice(8, 12), `4${hash.slice(13, 16)}`, `a${hash.slice(17, 20)}`]
      .concat(hash.slice(20, 32))
      .join("-")
      .toUpperCase();
  }

  /** Adds an action and returns a reference to its result. */
  add(action: string, parameters: TFields = {}, result = "Result"): TReference {
    const id = this.id();

    this.list.push({
      WFWorkflowActionIdentifier: `is.workflow.actions.${action}`,
      WFWorkflowActionParameters: { UUID: id, ...parameters },
    });

    return { Type: "ActionOutput", OutputUUID: id, OutputName: result };
  }

  /** A block of actions: `steps` gets a function that starts its next branch. */
  block(action: string, start: TFields, steps: (branch: (fields?: TFields) => void) => void): void {
    const group = { GroupingIdentifier: this.id() };

    this.add(action, { ...group, WFControlFlowMode: 0, ...start });
    steps((branch = {}) => this.add(action, { ...group, WFControlFlowMode: 1, ...branch }));
    this.add(action, { ...group, WFControlFlowMode: 2 });
  }

  /** Removes everything in `value` that matches `pattern`. */
  without(value: TReference, pattern: string): TReference {
    return this.add(
      "text.replace",
      {
        WFInput: text`${value}`,
        WFReplaceTextFind: pattern,
        WFReplaceTextReplace: "",
        WFReplaceTextRegularExpression: true,
      },
      "Updated Text",
    );
  }

  /** Runs `steps` when `value` doesn't contain `part`. */
  unless(value: TReference, part: string, steps: () => void): void {
    const DOES_NOT_CONTAIN = 999;

    this.block(
      "conditional",
      {
        WFInput: { Type: "Variable", Variable: attachment(value) },
        WFCondition: DOES_NOT_CONTAIN,
        WFConditionalActionString: part,
      },
      steps,
    );
  }

  /** The day of `date` as 2027-01-02, whatever calendar and language the phone uses. */
  day(date: TReference, withTime = false): TReference {
    return this.add(
      "format.date",
      {
        WFDate: text`${date}`,
        WFDateFormatStyle: "ISO 8601",
        WFISO8601IncludeTime: withTime,
      },
      "Formatted Date",
    );
  }
}
