import type { ReactNode } from "react";

function Icon(props: { children: ReactNode }) {
  return (
    <svg
      className="ui-icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {props.children}
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <Icon>
      <rect x="2.25" y="3.25" width="11.5" height="10.5" rx="2" />
      <path d="M2.5 6.75h11M5.5 1.75v2.5M10.5 1.75v2.5" />
    </Icon>
  );
}

export function ChevronIcon() {
  return (
    <Icon>
      <path d="m4.5 6.25 3.5 3.5 3.5-3.5" />
    </Icon>
  );
}

export function BackIcon() {
  return (
    <Icon>
      <path d="M9.75 4.5 6.25 8l3.5 3.5" />
    </Icon>
  );
}

export function ForwardIcon() {
  return (
    <Icon>
      <path d="M6.25 4.5 9.75 8l-3.5 3.5" />
    </Icon>
  );
}

export function CheckIcon() {
  return (
    <Icon>
      <path d="m3.5 8.5 3 3 6-7" />
    </Icon>
  );
}

export function CopyIcon() {
  return (
    <Icon>
      <rect x="5.75" y="5.75" width="7.5" height="7.5" rx="1.75" />
      <path d="M10.25 5.5V4.5a1.75 1.75 0 0 0-1.75-1.75h-4A1.75 1.75 0 0 0 2.75 4.5v4c0 .97.78 1.75 1.75 1.75h1" />
    </Icon>
  );
}

export function PipetteIcon() {
  return (
    <Icon>
      <path d="m8.25 5.25 2.5 2.5M9.25 6.25l-5.6 5.6a1 1 0 0 0-.3.7v1.1h1.1a1 1 0 0 0 .7-.3l5.6-5.6M9 4.5l1.6-1.6a1.77 1.77 0 0 1 2.5 2.5L11.5 7" />
    </Icon>
  );
}
