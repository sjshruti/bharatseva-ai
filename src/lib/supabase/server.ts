// =====================================================
// Supabase Server Client
// Use in Server Components and API Routes only
// =====================================================
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

// For Server Components (reads session from cookies)
export const createServerClient = () =>
  createServerComponentClient({ cookies });

// Admin client — bypasses RLS (use ONLY in API routes with caution)
export const createAdminClient = () =>
  createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
