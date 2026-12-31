import { dayInTimeZone, type TDay } from "@daymark/core";

/** Leaves the zone out of the link, so the Worker uses the phone's location. */
export const FOLLOW_PHONE = "auto";
export const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

export function todayIn(timeZone: string): TDay {
  return dayInTimeZone(new Date(), timeZone === FOLLOW_PHONE ? TIME_ZONE : timeZone);
}

export function todayHere(): TDay {
  return todayIn(TIME_ZONE);
}
