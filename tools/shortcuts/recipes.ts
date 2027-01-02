import { Actions, attachment, CURRENT_DATE, fields, REPEAT_ITEM, text } from "./actions";
import type { TReference } from "./actions";
import type { TPlist } from "./plist";
import { WORDS } from "./words";

interface ILink {
  link: TReference;
  /** The address of the picture, which never holds the key. */
  picture: TReference;
}

interface IRecipe {
  /** Shortcuts names an added shortcut after its file. */
  name: string;
  steps: (actions: Actions, link: ILink) => void;
  triggers?: TPlist[];
}

const ICON = { WFWorkflowIconStartColor: 255, WFWorkflowIconGlyphNumber: 61440 };

/** The version of Shortcuts on iOS 27.0, the first that can share automations. */
const CLIENT = "5206.0.6.501";

function readLink(actions: Actions): ILink {
  const link = actions.add("gettext", { WFTextActionText: "" }, "Text");

  return { link, picture: actions.without(link, "#.*|\\s") };
}

function setWallpaper(actions: Actions, { picture }: ILink): void {
  const image = actions.add("downloadurl", { WFURL: text`${picture}` }, "Contents of URL");

  actions.add("wallpaper.set", {
    WFInput: attachment(image),
    WFWallpaperLocation: ["Lock Screen"],
    WFWallpaperShowPreview: false,
    WFWallpaperSmartCrop: false,
    WFWallpaperLegibilityBlur: false,
  });
  // Without this the wallpaper is the shortcut's result, and the phone asks before giving it out.
  actions.add("nothing");
}

/** Stops with an explanation if the link has no key after a #. */
function needKey(actions: Actions, { link }: ILink): void {
  actions.unless(link, "#", () => {
    actions.add("alert", {
      WFAlertActionTitle: WORDS.needsLogin,
      WFAlertActionMessage: WORDS.needsLoginBody,
      WFAlertActionCancelButtonShown: false,
    });
    actions.add("exit");
  });
}

/** Returns a function that saves one day on the site the link came from. */
function saver(actions: Actions, { link, picture }: ILink) {
  const key = actions.without(link, "^[^#]*#|\\s");
  const site = actions.without(picture, "(?<=[^:/])/.*");

  return (day: TReference, record: Parameters<typeof fields>[0][number]): void => {
    actions.add("downloadurl", {
      WFURL: text`${site}/api/wallpaper/days`,
      WFHTTPMethod: "PUT",
      ShowHeaders: true,
      WFHTTPHeaders: fields([{ key: "Authorization", value: text`Bearer ${key}` }]),
      WFHTTPBodyType: "JSON",
      WFJSONValues: fields([{ key: "day", value: text`${day}` }, record]),
    });
  };
}

/** Skips `steps` in the hour after midnight, when the automation runs and the phone is locked. */
function exceptAtMidnight(actions: Actions, steps: () => void): void {
  actions.unless(actions.day(CURRENT_DATE, true), "T00:", steps);
}

function logToday(actions: Actions, link: ILink): void {
  exceptAtMidnight(actions, () => {
    needKey(actions, link);
    const save = saver(actions, link);
    const today = actions.day(CURRENT_DATE);
    const choices = [WORDS.win, WORDS.loss, WORDS.later];

    actions.block(
      "choosefrommenu",
      { WFMenuPrompt: WORDS.menu, WFMenuItems: choices },
      (branch) => {
        branch({ WFMenuItemTitle: WORDS.win });
        save(today, { key: "result", value: "win" });
        branch({ WFMenuItemTitle: WORDS.loss });
        save(today, { key: "result", value: "loss" });
        branch({ WFMenuItemTitle: WORDS.later });
      },
    );
  });
  setWallpaper(actions, link);
}

const row = (property: string, operator: number, values: Record<string, TPlist>): TPlist => ({
  Property: property,
  Operator: operator,
  Values: values,
  Bounded: true,
  Removable: false,
});

function sendDistance(actions: Actions, link: ILink): void {
  const IS = 4;
  const IN_THE_LAST = 1001;
  const DAYS = 16;

  exceptAtMidnight(actions, () => {
    needKey(actions, link);
    const save = saver(actions, link);
    // Health removes what the iPhone and Apple Watch both counted only when it groups by day. The
    // oldest day can be cut short, so this reads three and keeps today and yesterday.
    const days = actions.add(
      "filter.health.quantity",
      {
        WFContentItemFilter: {
          WFSerializationType: "WFContentPredicateTableTemplate",
          Value: {
            WFActionParameterFilterPrefix: 1,
            WFContentPredicateBoundedDate: false,
            WFActionParameterFilterTemplates: [
              row("Type", IS, {
                Enumeration: {
                  WFSerializationType: "WFStringSubstitutableState",
                  Value: "Walking + Running Distance",
                },
              }),
              row("Start Date", IN_THE_LAST, { Number: "3", Unit: DAYS }),
            ],
          },
        },
        WFContentItemSortProperty: "Start Date",
        WFContentItemSortOrder: "Latest First",
        WFContentItemLimitEnabled: true,
        WFContentItemLimitNumber: 2,
        WFHKSampleFilteringGroupBy: "Day",
        WFHKSampleFilteringFillMissing: true,
        WFHKSampleFilteringUnit: "km",
      },
      "Health Samples",
    );

    actions.block("repeat.each", { WFInput: attachment(days) }, () => {
      const detail = (name: string): TReference =>
        actions.add(
          "properties.health.quantity",
          { WFInput: attachment(REPEAT_ITEM), WFContentItemPropertyName: name },
          name,
        );
      const day = actions.day(detail("Start Date"));

      save(day, { key: "distance", value: text`${detail("Value")}`, type: "number" });
    });
  });
  setWallpaper(actions, link);
}

const trigger = (identifier: string, id: string, parameters: Record<string, TPlist>): TPlist => ({
  WFTriggerIdentifier: identifier,
  WFTriggerUUID: id,
  WFTriggerSerializedParameters: parameters,
});

const midnight = (time: Date): TPlist =>
  trigger("WFTimeOfDayTrigger", "5D0C4A51-7C5E-4B7B-9C0B-0A6D3E1F2B01", { WFTime: time });

/** When a charger is connected, which is what Shortcuts picks when nothing is set. */
const CHARGER = trigger("WFPlugInTrigger", "5D0C4A51-7C5E-4B7B-9C0B-0A6D3E1F2B02", {});

export const RECIPES: IRecipe[] = [
  { name: "Daymark", steps: setWallpaper },
  { name: "Daymark Log", steps: logToday },
  { name: "Daymark Distance", steps: sendDistance, triggers: [CHARGER] },
];

/** `time` is any midnight where the phone is, because the file can only hold an exact moment. */
export function shortcut({ name, steps, triggers = [] }: IRecipe, time: Date): TPlist {
  const actions = new Actions(name);

  steps(actions, readLink(actions));

  return {
    WFWorkflowClientVersion: CLIENT,
    WFWorkflowMinimumClientVersion: 900,
    WFWorkflowMinimumClientVersionString: "900",
    WFWorkflowIcon: ICON,
    WFWorkflowTypes: [],
    WFQuickActionSurfaces: [],
    WFWorkflowInputContentItemClasses: [],
    WFWorkflowOutputContentItemClasses: [],
    WFWorkflowHasOutputFallback: false,
    WFWorkflowHasShortcutInputVariables: false,
    WFWorkflowImportQuestions: [
      {
        ActionIndex: 0,
        Category: "Parameter",
        ParameterKey: "WFTextActionText",
        Text: WORDS.askLink,
        DefaultValue: "",
      },
    ],
    WFWorkflowActions: actions.list,
    WFWorkflowTriggers: [midnight(time), ...triggers],
  };
}
