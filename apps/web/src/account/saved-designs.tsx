import { designFromQuery, readRecord, turnOf, type TDay, type TDesign } from "@daymark/core";
import { useEffect, useRef } from "react";

import { ACCOUNT, CALENDARS, type TCalendar } from "../content";
import { paintWallpaper } from "../preview/paint";
import { Button } from "../ui/button";
import type { IAccount } from "./client";

export const MAX_DESIGNS = 7;
/** Small pictures are quicker to draw. This is the width of the narrowest iPhone, times one. */
const PICTURE_WIDTH = 402;

interface ISavedDesigns {
  account: IAccount;
  today: TDay;
  isBusy: boolean;
  onEdit: (query: string, slot?: number) => void;
  onSave: (designs: readonly string[]) => Promise<boolean>;
}

export function SavedDesigns(props: ISavedDesigns) {
  const { account, today, isBusy, onEdit, onSave } = props;
  const { designs: queries, days } = account;
  const designs = queries.flatMap((query, slot) => {
    const parsed = designFromQuery(new URLSearchParams(query));

    return parsed.ok ? [{ slot, query, design: parsed.design }] : [];
  });
  const current = turnOf(
    designs.map(({ design }) => design),
    today,
  );

  return (
    <section>
      <h3>{ACCOUNT.designs}</h3>
      <p className="hint">{ACCOUNT.designsHint}</p>
      <ul className="saved-designs">
        {designs.map(({ slot, query, design }) => {
          const name = design.cal === "goal" ? design.title : CALENDARS[design.cal].name;

          return (
            <li key={`${slot}-${query}`}>
              <Picture design={design} days={days} today={today} label={name} />
              <strong>{name}</strong>
              <span className="hint">{design === current && ACCOUNT.today}</span>
              <div className="link-actions">
                <Button
                  variant="secondary"
                  aria-label={ACCOUNT.editLabel(name)}
                  onClick={() => onEdit(query, slot)}
                >
                  {ACCOUNT.edit}
                </Button>
                {queries.length > 1 && (
                  <Button
                    variant="ghost"
                    aria-label={ACCOUNT.removeLabel(name)}
                    disabled={isBusy}
                    onClick={() => void onSave(queries.filter((_, other) => other !== slot))}
                  >
                    {ACCOUNT.remove}
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {queries.length < MAX_DESIGNS && (
        <div className="add-design" role="group" aria-label={ACCOUNT.add}>
          <span>{ACCOUNT.add}</span>
          {(["life", "year", "goal"] as const).map((calendar) => (
            <Button
              key={calendar}
              variant="secondary"
              onClick={() => onEdit(startOf(calendar, queries))}
            >
              {ACCOUNT.calendars[calendar]}
            </Button>
          ))}
        </div>
      )}
    </section>
  );
}

/** A new design is for the same phone, and looks like the first one. */
function startOf(calendar: TCalendar, queries: readonly string[]): string {
  const query = new URLSearchParams(queries[0]);

  query.set("cal", calendar);
  for (const name of ["title", "from", "to", "track"]) query.delete(name);

  return String(query);
}

interface IPicture {
  design: TDesign;
  days: IAccount["days"];
  today: TDay;
  label: string;
}

function Picture(props: IPicture) {
  const { design, days, today, label } = props;
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const h = Math.round((design.h / design.w) * PICTURE_WIDTH);

    if (canvas.current)
      paintWallpaper(canvas.current, { ...design, w: PICTURE_WIDTH, h }, today, undefined, {
        record: readRecord(days),
      });
  }, [design, days, today]);

  return <canvas ref={canvas} role="img" aria-label={label} />;
}
