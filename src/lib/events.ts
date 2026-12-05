import { db, ensureSchema } from "./db";
import { billingKey } from "./billing";

// Note that one submittal was produced (who and when only, never its content)
export async function logSubmittal(e: { userId: string; orgId: string | null; holderKind: "user" | "org"; source: string }) {
  await ensureSchema();
  await db()`
    insert into app.submittal_events (user_id, org_id, holder_kind, source, live)
    values (${e.userId}, ${e.orgId}, ${e.holderKind}, ${e.source}, ${billingKey() === "billingLive"})`;
}
