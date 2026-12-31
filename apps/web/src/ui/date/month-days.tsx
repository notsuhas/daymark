import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  createCalendarController,
} from "@ui-sdk/react/calendar";
import { useEffect, useState, type ReactNode } from "react";

import { DATE } from "../../content/controls";
import { BackIcon, ForwardIcon } from "../icons";
import { LOCALE, type IDateRange } from "./range";

interface IMonthDays {
  value: string;
  month: string;
  range: IDateRange;
  onMonthChange: (month: string) => void;
  onPick: (date: string) => void;
  /** Sits between the arrows and leads to the month and year lists. */
  children: ReactNode;
}

export function MonthDays(props: IMonthDays) {
  const { value, month, range, onMonthChange, onPick, children } = props;
  const [calendar] = useState(() => createCalendarController());

  // The month list just closed, so the arrow keys should carry on from a day.
  useEffect(() => calendar.focus(), [calendar]);

  return (
    <Calendar
      className="ui-calendar"
      controller={calendar}
      locale={LOCALE}
      value={value || null}
      month={month}
      min={range.min}
      max={range.max}
      fixedWeeks
      showOutsideDays
      weekdayFormat="narrow"
      onMonthChange={(next) => onMonthChange(next)}
      onValueChange={(next) => typeof next === "string" && onPick(next)}
    >
      <CalendarHeading className="ui-hidden" />
      <div className="ui-date-top">
        <CalendarPrevious className="ui-icon-button" aria-label={DATE.previous}>
          <BackIcon />
        </CalendarPrevious>
        {children}
        <CalendarNext className="ui-icon-button" aria-label={DATE.next}>
          <ForwardIcon />
        </CalendarNext>
      </div>
      <CalendarGrid className="ui-days">
        <CalendarWeekdays>
          {(index) => <CalendarWeekday className="ui-weekday" index={index} />}
        </CalendarWeekdays>
        <CalendarWeeks>
          {(cell) => <CalendarDay className="ui-day" value={cell.date} />}
        </CalendarWeeks>
      </CalendarGrid>
    </Calendar>
  );
}
