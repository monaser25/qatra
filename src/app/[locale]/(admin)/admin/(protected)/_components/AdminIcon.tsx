import type { ReactNode } from "react";

// The collapsed rail has room for a glyph and nothing else, so every sidebar
// entry needs one. Drawn on the site's 24px stroke grid so they sit with the
// arrows and marks already used on the public pages.
export type AdminIconName =
  | "content"
  | "home"
  | "inquiries"
  | "logout"
  | "settings"
  | "users"
  | "viewSite";

const iconShapes: Readonly<Record<AdminIconName, ReactNode>> = {
  home: <path d="M4 10.4 12 4l8 6.4V20h-5v-6H9v6H4z" />,
  content: (
    <>
      <path d="M6 3h8l5 5v13H6z" />
      <path d="M14 3v5h5M9.5 13h6M9.5 17h3.5" />
    </>
  ),
  inquiries: (
    <>
      <path d="M4 6h16v12H4z" />
      <path d="m4 7 8 5.5L20 7" />
    </>
  ),
  users: (
    <>
      <path d="M2.5 20v-1.2a4.3 4.3 0 0 1 4.3-4.3h2a4.3 4.3 0 0 1 4.3 4.3V20" />
      <path d="M10.6 7.3a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 0 1 5.6 0" />
      <path d="M17 20v-1.2a4.3 4.3 0 0 0-2.2-3.7M15.2 7.6a2.8 2.8 0 0 1 0 5" />
    </>
  ),
  settings: <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4" />,
  viewSite: (
    <>
      <path d="M14 4h6v6M20 4l-8.5 8.5" />
      <path d="M18 14.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4.5" />
    </>
  ),
  logout: <path d="m15 17 5-5-5-5M20 12H9M12 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h6" />,
};

export function AdminIcon({ name }: Readonly<{ name: AdminIconName }>) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {iconShapes[name]}
    </svg>
  );
}
