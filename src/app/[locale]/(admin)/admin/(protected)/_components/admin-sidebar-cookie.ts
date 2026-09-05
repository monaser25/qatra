// Deliberately not a "use client" module. The layout reads this cookie on the
// server so the rail is already the right width in the first paint, and every
// export of a "use client" module becomes a client reference that the server
// cannot call — which is exactly the 500 that shipped in #69.
export const ADMIN_SIDEBAR_COOKIE = "admin-sidebar";
export const ADMIN_SIDEBAR_COLLAPSED = "collapsed";
export const ADMIN_SIDEBAR_EXPANDED = "expanded";

export function isAdminSidebarCollapsed(cookieValue: string | undefined) {
  return cookieValue === ADMIN_SIDEBAR_COLLAPSED;
}
