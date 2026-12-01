import { createClient } from "@supabase/supabase-js";

const url = process.env.REACT_APP_SUPABASE_URL || "";
const anonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || "";

const client = url && anonKey
  ? createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  : null;

export async function subscribeNewsletter(email) {
  if (!client) return { ok: false, message: "Newsletter signup isn’t configured yet." };
  const { error } = await client.from("newsletter_subscribers").insert({ email });
  if (!error) return { ok: true };
  if (error.code === "23505") return { ok: false, message: "You’re already on the list." };
  return { ok: false, message: "Couldn’t save that email. Try again." };
}
