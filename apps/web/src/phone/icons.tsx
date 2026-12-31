/** The status bar's symbols, in points and from the same left and top as on a 402 point screen. */
export function StatusIcons() {
  return (
    <g>
      {[4, 6, 8.5, 11.5].map((height, index) => (
        <rect key={height} x={index * 5} y={12 - height} width={3.2} height={height} rx={1} />
      ))}
      <g transform="translate(26 0)">
        <path d="M8.5 2.6c2.5 0 4.8 1 6.5 2.6.1.1.3.1.4 0l1.3-1.3c.1-.1.1-.3 0-.4a11.8 11.8 0 0 0-16.4 0c-.1.1-.1.3 0 .4l1.3 1.3c.1.1.3.1.4 0a9.4 9.4 0 0 1 6.5-2.6Z" />
        <path d="M8.5 6.7c1.4 0 2.7.5 3.7 1.4.1.1.3.1.4 0L13.9 6.8c.1-.1.1-.3 0-.4a7.9 7.9 0 0 0-10.8 0c-.1.1-.1.3 0 .4l1.3 1.3c.1.1.3.1.4 0a5.5 5.5 0 0 1 3.7-1.4Z" />
        <path d="M11 9.6c.1-.1.1-.3 0-.4a3.9 3.9 0 0 0-5 0c-.1.1-.1.3 0 .4l2.3 2.3c.1.1.3.1.4 0Z" />
      </g>
      <g transform="translate(51 -.4)">
        <rect
          x={0.5}
          y={0.5}
          width={23.7}
          height={11.8}
          rx={3.9}
          fill="none"
          stroke="currentColor"
          opacity={0.4}
        />
        <path d="M25.6 4.4v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" opacity={0.45} />
        <rect x={2} y={2} width={20.7} height={8.8} rx={2.5} />
      </g>
    </g>
  );
}

export function TorchIcon() {
  return (
    <svg viewBox="0 0 14 33">
      <path d="M2.4 0h9.2C13 0 14 1 14 2.4V3.7H0V2.4C0 1 1 0 2.4 0ZM0 5.2h14c0 3.9-3 5.1-3 8.3v16.7c0 1.6-1.1 2.8-2.7 2.8H5.7C4.1 33 3 31.8 3 30.2V13.5c0-3.2-3-4.4-3-8.3Zm7 8.3a2.5 2.5 0 0 0-2.5 2.5v3.3a2.5 2.5 0 0 0 5 0V16A2.5 2.5 0 0 0 7 13.5Zm0 4.1a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z" />
    </svg>
  );
}

export function CameraIcon() {
  return (
    <svg viewBox="0 0 28 22">
      <path
        d="M10.5 0h7c.9 0 1.6.4 2.1 1.1l1.3 1.9h3.2A3.9 3.9 0 0 1 28 6.9v11.2a3.9 3.9 0 0 1-3.9 3.9H3.9A3.9 3.9 0 0 1 0 18.1V6.9A3.9 3.9 0 0 1 3.9 3h3.2l1.3-1.9C8.9.4 9.6 0 10.5 0ZM14 5.8a6.3 6.3 0 1 0 0 12.6 6.3 6.3 0 0 0 0-12.6Zm0 2.2a4.1 4.1 0 1 1 0 8.2A4.1 4.1 0 0 1 14 8Zm9.6-1.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"
        fillRule="evenodd"
      />
    </svg>
  );
}
