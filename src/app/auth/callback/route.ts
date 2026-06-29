import type { NextRequest } from "next/server";

import { exchangeCodeAndRedirect } from "@/lib/supabase/auth-callback";

export async function GET(request: NextRequest) {
  return exchangeCodeAndRedirect(request, {
    fallbackAdminPath: "/en/admin",
    fallbackLoginPath: "/en/admin/login",
  });
}
