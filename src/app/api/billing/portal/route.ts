import { stripe } from "@/lib/stripe";
import { getBillingFor, type Holder } from "@/lib/billing";
import { currentAccount } from "@/lib/account";
import { rateLimited } from "@/lib/ratelimit";

export const runtime = "nodejs";

// Opens Stripe's Customer Portal: change plan, update card, see invoices, cancel.
// In a team, only admins can open the team's billing.
export async function POST(req: Request) {
  const { userId, orgId, isAdmin } = await currentAccount();
  if (!userId) return Response.json({ error: "Please sign in first." }, { status: 401 });
  const slow = await rateLimited([[`billing:${userId}`, 10, 60]]);
  if (slow) return slow;
  if (orgId && !isAdmin) return Response.json({ error: "Only a team admin can manage the team's billing." }, { status: 403 });

  const holder: Holder = orgId ? { kind: "org", id: orgId } : { kind: "user", id: userId };
  const billing = await getBillingFor(holder);
  if (!billing.stripeCustomerId) {
    return Response.json({ error: "No billing account yet. Choose a plan first." }, { status: 400 });
  }
  try {
    const session = await stripe().billingPortal.sessions.create({
      customer: billing.stripeCustomerId,
      return_url: `${new URL(req.url).origin}/dashboard/billing`,
    });
    return Response.json({ url: session.url });
  } catch (err) {
    console.error("Portal failed", err);
    return Response.json({ error: "Could not open billing. Please try again in a minute." }, { status: 500 });
  }
}
