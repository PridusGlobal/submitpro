import { allowanceOf, getBillingFor, resolveHolder } from "@/lib/billing";
import { currentAccount, teamName } from "@/lib/account";

export const runtime = "nodejs";

// Plan and usage summary for the account the recruiter is working in
export async function GET() {
  const { userId, orgId, isAdmin } = await currentAccount();
  if (!userId) return Response.json({ error: "Please sign in first." }, { status: 401 });

  // What pays for the next submittal
  const { holder, billing } = await resolveHolder(userId, orgId);
  const allowance = allowanceOf(billing, { free: holder.kind === "user" });

  // What the Billing page manages: the team (when in one) or the person
  const managed = orgId ? await getBillingFor({ kind: "org", id: orgId }) : billing;

  return Response.json({
    allowance,
    payer: holder.kind,
    team: orgId ? { name: await teamName(orgId), isAdmin } : null,
    teamAllowance: orgId ? allowanceOf(managed, { free: false }) : null,
    hasCustomer: !!managed.stripeCustomerId,
  });
}
