import "server-only";

import {
  getCurrentProfile,
  type Profile,
  type UserRole,
} from "@/lib/supabase/auth";

export type RoleCapabilities = Readonly<{
  isAdmin: boolean;
  canManageContent: boolean;
  canManageInquiries: boolean;
  canManageUsers: boolean;
}>;

export function capabilitiesFor(role: UserRole): RoleCapabilities {
  return {
    isAdmin: role === "admin",
    canManageContent: role === "admin" || role === "editor",
    canManageInquiries: role === "admin" || role === "sales",
    canManageUsers: role === "admin",
  };
}

export async function getCurrentProfileWithCapabilities(): Promise<{
  profile: Profile | null;
  capabilities: RoleCapabilities;
}> {
  const profile = await getCurrentProfile();

  return {
    profile,
    capabilities: profile?.is_active
      ? capabilitiesFor(profile.role)
      : {
          isAdmin: false,
          canManageContent: false,
          canManageInquiries: false,
          canManageUsers: false,
        },
  };
}
