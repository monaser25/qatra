import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  ADMIN_SIDEBAR_COLLAPSED,
  ADMIN_SIDEBAR_EXPANDED,
  isAdminSidebarCollapsed,
} from "@/app/[locale]/(admin)/admin/(protected)/_components/admin-sidebar-cookie";

const COMPONENTS_DIR = join(
  process.cwd(),
  "src/app/[locale]/(admin)/admin/(protected)/_components",
);

describe("isAdminSidebarCollapsed", () => {
  it("collapses only on the exact collapsed value", () => {
    expect(isAdminSidebarCollapsed(ADMIN_SIDEBAR_COLLAPSED)).toBe(true);
    expect(isAdminSidebarCollapsed(ADMIN_SIDEBAR_EXPANDED)).toBe(false);
    expect(isAdminSidebarCollapsed(undefined)).toBe(false);
    expect(isAdminSidebarCollapsed("")).toBe(false);
    expect(isAdminSidebarCollapsed("Collapsed")).toBe(false);
  });
});

// The protected admin layout is a server component and calls this helper while
// rendering. Every export of a "use client" module is a client reference, so
// living in one makes that call throw at runtime and 500s the whole admin --
// which is what shipped in #69 and what this guards against. The build does not
// catch it: it is a runtime error, and the unauthenticated request redirects to
// the login page before the layout ever renders.
describe("the module the server layout imports", () => {
  it("is not a client module", () => {
    const source = readFileSync(
      join(COMPONENTS_DIR, "admin-sidebar-cookie.ts"),
      "utf8",
    );
    expect(source).not.toMatch(/^\s*["']use client["']/m);
  });

  it("is where the layout reads the cookie from, not AdminShell", () => {
    const layout = readFileSync(
      join(COMPONENTS_DIR, "..", "layout.tsx"),
      "utf8",
    );
    expect(layout).toMatch(
      /isAdminSidebarCollapsed[\s\S]*?from "\.\/_components\/admin-sidebar-cookie"/,
    );
    const adminShell = readFileSync(
      join(COMPONENTS_DIR, "AdminShell.tsx"),
      "utf8",
    );
    expect(adminShell).toMatch(/^\s*["']use client["']/m);
    expect(adminShell).not.toMatch(/export function isAdminSidebarCollapsed/);
  });
});
