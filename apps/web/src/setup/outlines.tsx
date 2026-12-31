/** Plain phone outlines, told apart by their camera cutouts. */
function PhoneOutline(props: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      {props.children}
    </svg>
  );
}

export function IphoneOutline() {
  return (
    <PhoneOutline>
      <rect x="8.5" y="2.5" width="15" height="27" rx="4" />
      <path d="M14 6.25h4" strokeWidth="2.5" strokeLinecap="round" />
    </PhoneOutline>
  );
}

export function AndroidOutline() {
  return (
    <PhoneOutline>
      <rect x="8.5" y="2.5" width="15" height="27" rx="2.5" />
      <circle cx="16" cy="6.25" r="1.25" fill="currentColor" stroke="none" />
    </PhoneOutline>
  );
}
