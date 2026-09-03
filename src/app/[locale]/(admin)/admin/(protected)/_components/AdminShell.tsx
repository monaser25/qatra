"use client";

import { useState, type ReactNode } from "react";

export const ADMIN_SIDEBAR_COOKIE = "admin-sidebar";
const COLLAPSED_VALUE = "collapsed";
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

type Props = Readonly<{
  children: ReactNode;
  collapseLabel: string;
  // Read from the cookie on the server, so the rail is already the right width
  // in the first paint instead of snapping once the client picks it up.
  defaultCollapsed: boolean;
  expandLabel: string;
  sidebar: ReactNode;
}>;

export function AdminShell({
  children,
  collapseLabel,
  defaultCollapsed,
  expandLabel,
  sidebar,
}: Props) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  function toggleSidebar() {
    const nextCollapsed = !collapsed;
    setCollapsed(nextCollapsed);
    document.cookie = [
      `${ADMIN_SIDEBAR_COOKIE}=${nextCollapsed ? COLLAPSED_VALUE : "expanded"}`,
      "path=/",
      `max-age=${ONE_YEAR_IN_SECONDS}`,
      "samesite=lax",
    ].join("; ");
  }

  return (
    <div className={`admin-shell${collapsed ? " is-collapsed" : ""}`}>
      <header className="admin-header" id="admin-sidebar">
        <div className="admin-header-inner">{sidebar}</div>
        <button
          aria-controls="admin-sidebar"
          aria-expanded={!collapsed}
          className="admin-sidebar-toggle"
          onClick={toggleSidebar}
          type="button"
        >
          <span className="admin-visually-hidden">
            {collapsed ? expandLabel : collapseLabel}
          </span>
          <svg
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.2"
            viewBox="0 0 24 24"
          >
            <path d="m14 7-5 5 5 5" />
          </svg>
        </button>
      </header>
      <main className="admin-main">{children}</main>
    </div>
  );
}

export function isAdminSidebarCollapsed(cookieValue: string | undefined) {
  return cookieValue === COLLAPSED_VALUE;
}
