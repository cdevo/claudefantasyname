import { createClient } from "@supabase/supabase-js";

// Public read-only client. RLS limits the anon key to published entities,
// approved components, categories, and accepted relationships.
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
}
