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

export function CloseIcon() {
  return (
    <Icon>
      <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
    </Icon>
  );
}

export function PlayIcon() {
  return (
    <svg className="ui-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M5 3.3v9.4c0 .6.65.96 1.16.65l7.6-4.7a.76.76 0 0 0 0-1.3l-7.6-4.7A.76.76 0 0 0 5 3.3Z" />
    </svg>
  );
}

export function PipetteIcon() {
  return (
    <Icon>
      <path d="m8.25 5.25 2.5 2.5M9.25 6.25l-5.6 5.6a1 1 0 0 0-.3.7v1.1h1.1a1 1 0 0 0 .7-.3l5.6-5.6M9 4.5l1.6-1.6a1.77 1.77 0 0 1 2.5 2.5L11.5 7" />
    </Icon>
  );
}

export function GitHubIcon() {
  return (
    <svg className="ui-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  );
}
