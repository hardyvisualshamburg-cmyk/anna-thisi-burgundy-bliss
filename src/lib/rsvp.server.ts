import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { sendTemplateEmail } from "./email-templates/send-email";
import type { StoredRsvp } from "./rsvp-email";

type Row = StoredRsvp & { id: string };

/** Uses the public key, so the insert-only database policy still checks every reply. */
export async function storeRsvp(row: Row): Promise<boolean> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) { console.error("rsvp: backend not configured"); return false; }
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const h = new Headers(init?.headers);
      if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
      h.set("apikey", key);
      return fetch(input, { ...init, headers: h });
    } },
  });
  const { error } = await client.from("rsvps").insert(row);
  if (error) console.error("rsvp insert failed", error.code, error.message);
  return !error;
}

/** The reply is already stored: a failed email is logged with the row id. A failed key stays used, so a resend needs a new one. */
export async function notifyCouple(row: Row): Promise<void> {
  const { id, ...rsvp } = row;
  try {
    const result = await sendTemplateEmail("rsvp-notification", "", {
      templateData: { rsvp }, idempotencyKey: `rsvp-notification-${id}`,
    });
    if (!result.sent) console.error("rsvp email not sent", id, result.reason);
  } catch (e) {
    console.error("rsvp email failed", id, e instanceof Error ? e.message : e);
  }
}
