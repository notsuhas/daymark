export function SignalIcon() {
  return (
    <svg viewBox="0 0 18 12">
      <rect x="0" y="8" width="3" height="4" rx="1" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
      <rect x="10" y="3" width="3" height="9" rx="1" />
      <rect x="15" y="0" width="3" height="12" rx="1" />
    </svg>
  );
}

export function WifiIcon() {
  return (
    <svg viewBox="0 0 17 12" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 4.2a10.8 10.8 0 0 1 15 0M3.8 7.2a6.8 6.8 0 0 1 9.4 0" strokeLinecap="round" />
      <circle cx="8.5" cy="10.2" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function BatteryIcon() {
  return (
    <svg viewBox="0 0 27 12">
      <rect
        x="0.5"
        y="0.5"
        width="22.6"
        height="11"
        rx="3.4"
        fill="none"
        stroke="currentColor"
        opacity="0.45"
      />
      <rect x="2" y="2" width="16" height="8" rx="2" />
      <path d="M24.6 4v4c.9-.3 1.5-1.100 1.500-2s-.6-1.700-1.500-2Z" opacity="0.5" />
    </svg>
  );
}

export function TorchIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M7.500 3h9a.8.8 0 0 1 .8.8V5H6.700V3.800a.8.8 0 0 1 .8-.8ZM6.700 6.400h10.600c0 2.300-2.500 3.300-2.500 5.400v8.200a1.200 1.200 0 0 1-1.200 1.200h-3.200A1.200 1.200 0 0 1 9.200 20v-8.200c0-2.100-2.500-3.100-2.500-5.400Zm5.300 6a1.300 1.300 0 0 0-1.300 1.300v1.400a1.300 1.300 0 0 0 2.600 0v-1.400a1.300 1.300 0 0 0-1.300-1.300Z" />
    </svg>
  );
}

export function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path
        d="M9.300 4.500h5.400c.5 0 .9.200 1.200.6l1 1.500h2.300A2.300 2.300 0 0 1 21.500 8.900v8.300a2.300 2.300 0 0 1-2.300 2.300H4.800a2.300 2.300 0 0 1-2.300-2.300V8.900a2.300 2.300 0 0 1 2.300-2.300h2.300l1-1.500c.3-.4.7-.6 1.200-.6Zm2.700 4.300a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400Zm0 1.600a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200Z"
        fillRule="evenodd"
      />
    </svg>
  );
}
