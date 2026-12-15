const base = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const Plus = () => (
  <svg {...base}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const Minus = () => (
  <svg {...base}>
    <path d="M5 12h14" />
  </svg>
);
export const Calendar = () => (
  <svg {...base} width={26} height={26}>
    <path d="M4 6.5h16V20H4zM4 11h16M8.5 4v4M15.5 4v4" />
  </svg>
);
export const Close = () => (
  <svg {...base}>
    <path d="M5 5l14 14M19 5L5 19" />
  </svg>
);
export const Arrow = () => (
  <svg {...base} width={20} height={20}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);
export const Back = () => (
  <svg {...base}>
    <path d="M20 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const Search = () => (
  <svg {...base}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </svg>
);
export const Pin = () => (
  <svg {...base}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
export const Mail = () => (
  <svg {...base}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M4 7l8 6 8-6" />
  </svg>
);
export const Instagram = () => (
  <svg {...base}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <path d="M17 7h.01" />
  </svg>
);
export const Facebook = () => (
  <svg {...base} fill="currentColor" stroke="none">
    <path d="M13.7 21v-7.4h2.5l.4-3h-2.9V8.7c0-.9.2-1.5 1.5-1.5h1.5V4.6c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.3H8.3v3h2.5V21z" />
  </svg>
);
export const Tiktok = () => (
  <svg {...base} fill="currentColor" stroke="none">
    <path d="M16 3h-3v12.2a2.5 2.5 0 1 1-2-2.5V9.6a5.6 5.6 0 1 0 5 5.6V9c1.1.8 2.5 1.3 4 1.3v-3A4.2 4.2 0 0 1 16 3z" />
  </svg>
);
export const Whatsapp = () => (
  <svg {...base} fill="currentColor" stroke="none">
    <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3zm0 16.3c-1.4 0-2.7-.4-3.8-1.1l-.3-.2-2.7.7.7-2.6-.2-.3A7.3 7.3 0 1 1 12 19.3zm4-5.4c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1l-.7.9c-.1.1-.3.2-.5.1a6 6 0 0 1-3-2.6c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.6.6-.9 1.3-.9 2.1.1 1 .5 1.9 1.1 2.7 1.1 1.6 2.6 2.9 4.4 3.6 1.6.6 1.9.5 2.3.4.6 0 1.3-.5 1.5-1 .2-.5.2-1 .1-1.1 0-.1-.2-.2-.6-.3z" />
  </svg>
);
