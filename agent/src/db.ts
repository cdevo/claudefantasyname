import { createClient } from "@supabase/supabase-js";
import { env } from "./env.js";

export function serviceClient() {
  return createClient(env.supabaseUrl, env.serviceRoleKey, {
    auth: { persistSession: false },
  });
}

export function anonClient() {
  return createClient(env.supabaseUrl, env.anonKey, {
    auth: { persistSession: false },
  });
}
