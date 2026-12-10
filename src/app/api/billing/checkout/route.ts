import { currentUser } from "@clerk/nextjs/server";
import { AUTOMATIC_TAX, CATALOG, YEARLY_LOOKUP, stripe, type CatalogItem, type PlanId } from "@/lib/stripe";
import { getBillingFor, hasActivePlan, setBillingFor, type Holder } from "@/lib/billing";
import { currentAccount, holderMetadata, teamName } from "@/lib/account";
import { rateLimited } from "@/lib/ratelimit";

export const runtime = "nodejs";

// Starts a Stripe-hosted Checkout for a plan (subscription) or a submittal pack (one-time).
// Starter is personal. Team and Agency belong to a team, and only its admins can buy them.
// Packs go to the team when an admin buys them while working in a team, otherwise to the person.
export async function POST(req: Request) {
  const { userId, orgId, isAdmin } = await currentAccount();
  if (!userId) return Response.json({ error: "Please sign in first." }, { status: 401 });
  const slow = await rateLimited([[`billing:${userId}`, 10, 60]]);
  if (slow) return slow;

  const { item, yearly } = (await req.json().catch(() => ({}))) as { item?: string; yearly?: boolean };
  if (!item || !(item in CATALOG)) return Response.json({ error: "Unknown plan." }, { status: 400 });
  const entry = CATALOG[item as CatalogItem];
  const isTeamPlan = item === "team" || item === "agency";

  if (isTeamPlan && !orgId) {
    return Response.json({ error: "Create your team first, then choose a team plan.", code: "need_team" }, { status: 400 });
  }
  if ((isTeamPlan || (entry.kind === "pack" && orgId)) && orgId && !isAdmin) {
    return Response.json({ error: "Only a team admin can buy plans or packs for the team." }, { status: 403 });
  }
  if (item === "starter" && orgId) {
    return Response.json(
      { error: "Starter is a personal plan. Switch to your personal account (top right), or choose Team for your team." },
      { status: 400 },
    );
  }

  const holder: Holder = orgId && (isTeamPlan || entry.kind === "pack") ? { kind: "org", id: orgId } : { kind: "user", id: userId };
  const meta = holderMetadata(holder);

  try {
    const s = stripe();
    const billing = await getBillingFor(holder);
    const origin = new URL(req.url).origin;

    // Already subscribed? Plan changes go through the billing portal instead.
    if (entry.kind === "plan" && billing.subscriptionId && billing.status && billing.status !== "canceled" && hasActivePlan(billing)) {
      return Response.json({ error: "This account already has a plan. Use Manage billing to change it." }, { status: 409 });
    }

    // Reuse the account's Stripe customer, or create one
    let customerId = billing.stripeCustomerId;
    if (!customerId) {
      const user = await currentUser();
      const name = holder.kind === "org" ? await teamName(holder.id) : user?.fullName || undefined;
      const customer = await s.customers.create({
        email: user?.primaryEmailAddress?.emailAddress,
        name,
        metadata: { ...meta, created_by: userId },
      });
      customerId = customer.id;
      await setBillingFor(holder, { stripeCustomerId: customerId });
    }

    // Plans can be paid monthly or yearly (12 months for the price of 10)
    const lookupKey = entry.kind === "plan" && yearly === true ? YEARLY_LOOKUP[item as PlanId] : entry.lookupKey;
    const prices = await s.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
    const price = prices.data[0];
    if (!price) return Response.json({ error: "That plan is not set up in Stripe yet." }, { status: 500 });

    const session = await s.checkout.sessions.create({
      mode: entry.kind === "plan" ? "subscription" : "payment",
      customer: customerId,
      client_reference_id: holder.id,
      line_items: [{ price: price.id, quantity: 1 }],
      success_url: `${origin}/dashboard/billing?status=success`,
      cancel_url: `${origin}/dashboard/billing?status=cancelled`,
      automatic_tax: { enabled: AUTOMATIC_TAX },
      ...(AUTOMATIC_TAX ? { customer_update: { address: "auto" as const, name: "auto" as const } } : {}),
      billing_address_collection: "required",
      tax_id_collection: { enabled: true },
      allow_promotion_codes: true,
      metadata: { ...meta, item, billing: entry.kind === "plan" ? (yearly ? "yearly" : "monthly") : "one-time", bought_by: userId },
      ...(entry.kind === "plan"
        ? { subscription_data: { metadata: { ...meta, plan: item, bought_by: userId } } }
        : { payment_intent_data: { metadata: { ...meta, item } }, invoice_creation: { enabled: true } }),
    });

    return Response.json({ url: session.url });
  } catch (err) {
    console.error("Checkout failed", err);
    return Response.json({ error: "Could not start checkout. Please try again in a minute." }, { status: 500 });
  }
}
