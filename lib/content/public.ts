import { createClient } from "@supabase/supabase-js";

// Public reads must never depend on the visitor's session or use admin credentials.
// The page's revalidation interval controls how long shared HTML is reused.
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
