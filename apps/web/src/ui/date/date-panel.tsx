import { monthNames } from "@ui-sdk/react/date";
import { useState } from "react";

import { DATE } from "../../content/controls";
import { ChevronIcon } from "../icons";
import { MonthDays } from "./month-days";
import { OptionGrid } from "./option-grid";
import { LOCALE, type IDateRange } from "./range";

interface IDatePanel {
  value: string;
  range: IDateRange;
  isBirthday: boolean;
  onPick: (date: string) => void;
}

const MONTHS = monthNames(LOCALE, "long");
const SHORT_MONTHS = monthNames(LOCALE, "short");

function yearsOf(range: IDateRange) {
  const first = Number(range.min.slice(0, 4));
  const count = Number(range.max.slice(0, 4)) - first + 1;

  return Array.from({ length: count }, (_, index) => {
    const year = String(first + index).padStart(4, "0");

    return { value: year, label: year };
  });
}

/** Days of one month, with lists to jump to another month or year. */
export function DatePanel(props: IDatePanel) {
  const { value, range, isBirthday, onPick } = props;
  const isInRange = value >= range.min && value <= range.max;
  const [month, setMonth] = useState((isInRange ? value : range.start).slice(0, 7));
  // Nobody wants to page back 30 years, so a birthday starts with the year.
  const [view, setView] = useState<"days" | "months" | "years">(
    isBirthday && !isInRange ? "years" : "days",
  );
  const year = month.slice(0, 4);
  const monthOfYear = month.slice(5);

  const showMonth = (next: string) => {
    const [first, last] = [range.min.slice(0, 7), range.max.slice(0, 7)];

    setMonth(next < first ? first : next > last ? last : next);
  };

  if (view === "years") {
    return (
      <div className="ui-date-panel">
        <p className="ui-date-top ui-date-title">{DATE.year}</p>
        <OptionGrid
          key="years"
          label={DATE.year}
          columns={4}
          options={yearsOf(range)}
          start={year}
          selected={isInRange ? value.slice(0, 4) : undefined}
          onPick={(next) => {
            showMonth(`${next}-${monthOfYear}`);
            setView(isBirthday ? "months" : "days");
          }}
        />
      </div>
    );
  }

  const yearButton = (
    <button
      type="button"
      className="ui-date-jump"
      aria-label={DATE.changeYear(year)}
      onClick={() => setView("years")}
    >
      {year}
      <ChevronIcon />
    </button>
  );

  if (view === "months") {
    return (
      <div className="ui-date-panel">
        <div className="ui-date-top ui-date-title">{yearButton}</div>
        <OptionGrid
          key="months"
          label={DATE.month}
          columns={3}
          options={SHORT_MONTHS.map((label, index) => {
            const number = String(index + 1).padStart(2, "0");
            const candidate = `${year}-${number}`;
            const isDisabled =
              candidate < range.min.slice(0, 7) || candidate > range.max.slice(0, 7);

            return { value: number, label, isDisabled };
          })}
          start={monthOfYear}
          selected={isInRange && value.startsWith(year) ? value.slice(5, 7) : undefined}
          onPick={(next) => {
            showMonth(`${year}-${next}`);
            setView("days");
          }}
        />
      </div>
    );
  }

  const monthName = MONTHS[Number(monthOfYear) - 1] ?? "";

  return (
    <div className="ui-date-panel">
      <MonthDays value={value} month={month} range={range} onMonthChange={setMonth} onPick={onPick}>
        <div className="ui-date-jumps">
          <button
            type="button"
            className="ui-date-jump"
            aria-label={DATE.changeMonth(monthName)}
            onClick={() => setView("months")}
          >
            {monthName}
            <ChevronIcon />
          </button>
          {yearButton}
        </div>
      </MonthDays>
    </div>
  );
}
