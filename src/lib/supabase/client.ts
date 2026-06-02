// =====================================================
// Supabase Browser Client
// Use in Client Components only
// =====================================================
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export const createClient = () =>
  createClientComponentClient({
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  });

// Singleton for client-side usage
let client: ReturnType<typeof createClient> | null = null;

export const getSupabaseClient = () => {
  if (!client) client = createClient();
  return client;
};
