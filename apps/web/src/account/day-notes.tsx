import { designFromQuery, formatDay, type IDayRecord, type TDay } from "@daymark/core";
import { useState } from "react";

import { LANGUAGE, NOTES } from "../content";
import { Button } from "../ui/button";
import { TextField } from "../ui/fields/text-field";
import type { IAccount, INote } from "./client";

const SHOWN = 14;
const MAX_DISTANCE = 1000;
const MILES_PER_KM = 0.621371;
const MS_PER_DAY = 86_400_000;
const LONG = new Intl.DateTimeFormat(LANGUAGE, {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

interface IDayNotes {
  account: IAccount;
  today: TDay;
  isBusy: boolean;
  onNote: (day: string, note: INote) => Promise<boolean>;
}

/** The last two weeks as dots. Each can be noted as a win or a loss, or with a distance. */
export function DayNotes(props: IDayNotes) {
  const { account, today, isBusy, onNote } = props;
  const [ago, setAgo] = useState(0);
  const tracking = account.designs.flatMap((query) => {
    const parsed = designFromQuery(new URLSearchParams(query));

    return parsed.ok && parsed.design.cal !== "life" ? [parsed.design] : [];
  });
  const hasWins = tracking.some(({ track }) => track === "wins");
  const distance = tracking.find(({ track }) => track === "distance");

  if (!hasWins && !distance) return <p className="hint">{NOTES.none}</p>;

  const noteOf = (day: TDay): IDayRecord => account.days[formatDay(day)] ?? {};
  const day = today - ago;
  const { result } = noteOf(day);

  return (
    <section className="day-notes">
      <h3>{NOTES.title}</h3>
      <p className="hint">{NOTES.lead}</p>
      <div className="day-dots">
        {Array.from({ length: SHOWN }, (_, i) => SHOWN - 1 - i).map((back) => {
          const note = noteOf(today - back);
          const said = note.result ? NOTES[note.result] : note.distance && String(note.distance);

          return (
            <button
              key={back}
              type="button"
              className="day-dot"
              data-result={note.result ?? (note.distance ? "distance" : undefined)}
              aria-pressed={back === ago}
              aria-label={`${nameOf(today - back)}: ${said ?? NOTES.empty}`}
              onClick={() => setAgo(back)}
            />
          );
        })}
      </div>
      <p className="day-name">{nameOf(day)}</p>
      {hasWins && (
        <div className="day-results">
          {(["win", "loss"] as const).map((value) => (
            <button
              key={value}
              type="button"
              className="tile"
              data-result={value}
              aria-pressed={result === value}
              disabled={isBusy}
              onClick={() =>
                void onNote(formatDay(day), { result: result === value ? null : value })
              }
            >
              {NOTES[value]}
            </button>
          ))}
        </div>
      )}
      {distance && (
        <DistanceField
          key={day}
          unit={distance.unit}
          km={noteOf(day).distance}
          isBusy={isBusy}
          onSave={(km) => void onNote(formatDay(day), { distance: km })}
        />
      )}
    </section>
  );
}

const nameOf = (day: TDay) => LONG.format(day * MS_PER_DAY);

interface IDistanceField {
  unit: "km" | "mi";
  km: number | undefined;
  isBusy: boolean;
  onSave: (km: number | null) => void;
}

function DistanceField(props: IDistanceField) {
  const { unit, km, isBusy, onSave } = props;
  const perKm = unit === "mi" ? MILES_PER_KM : 1;
  const [text, setText] = useState(km ? String(Math.round(km * perKm * 100) / 100) : "");
  // Many languages write 6,2 and not 6.2.
  const value = Number(text.trim().replace(",", ".")) / perKm;
  const isWrong = !(value >= 0 && value <= MAX_DISTANCE);

  return (
    <form
      className="day-distance"
      onSubmit={(event) => {
        event.preventDefault();

        if (!isWrong) onSave(value || null);
      }}
    >
      <TextField
        label={NOTES.distance(unit)}
        inputMode="decimal"
        value={text}
        hint={NOTES.distanceHint}
        error={isWrong ? NOTES.distanceWrong : undefined}
        onChange={setText}
      />
      <Button type="submit" variant="secondary" disabled={isBusy || isWrong}>
        {NOTES.save}
      </Button>
    </form>
  );
}
