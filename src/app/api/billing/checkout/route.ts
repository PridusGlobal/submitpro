import { auth, currentUser } from "@clerk/nextjs/server";
import { AUTOMATIC_TAX, CATALOG, stripe, type CatalogItem } from "@/lib/stripe";
import { getBilling, setBilling } from "@/lib/billing";

export const runtime = "nodejs";

// Starts a Stripe-hosted Checkout for a plan (subscription) or a submittal pack (one-time)
export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Please sign in first." }, { status: 401 });

  const { item } = (await req.json().catch(() => ({}))) as { item?: string };
  if (!item || !(item in CATALOG)) return Response.json({ error: "Unknown plan." }, { status: 400 });
  const entry = CATALOG[item as CatalogItem];

  try {
    const s = stripe();
    const billing = await getBilling(userId);
    const origin = new URL(req.url).origin;

    // Already subscribed? Plan changes go through the billing portal instead.
    if (entry.kind === "plan" && billing.subscriptionId && billing.status && billing.status !== "canceled") {
      return Response.json({ error: "You already have a plan. Use Manage billing to change it." }, { status: 409 });
    }

    // Reuse the agency's Stripe customer, or create one linked to this login
    let customerId = billing.stripeCustomerId;
    if (!customerId) {
      const user = await currentUser();
      const customer = await s.customers.create({
        email: user?.primaryEmailAddress?.emailAddress,
        name: user?.fullName || undefined,
        metadata: { clerk_user_id: userId },
      });
      customerId = customer.id;
      await setBilling(userId, { stripeCustomerId: customerId });
    }

    const prices = await s.prices.list({ lookup_keys: [entry.lookupKey], active: true, limit: 1 });
    const price = prices.data[0];
    if (!price) return Response.json({ error: "That plan is not set up in Stripe yet." }, { status: 500 });

    const session = await s.checkout.sessions.create({
      mode: entry.kind === "plan" ? "subscription" : "payment",
      customer: customerId,
      client_reference_id: userId,
      line_items: [{ price: price.id, quantity: 1 }],
      success_url: `${origin}/dashboard/billing?status=success`,
      cancel_url: `${origin}/dashboard/billing?status=cancelled`,
      automatic_tax: { enabled: AUTOMATIC_TAX },
      ...(AUTOMATIC_TAX ? { customer_update: { address: "auto" as const, name: "auto" as const } } : {}),
      billing_address_collection: "required",
      tax_id_collection: { enabled: true },
      allow_promotion_codes: true,
      metadata: { clerk_user_id: userId, item },
      ...(entry.kind === "plan"
        ? { subscription_data: { metadata: { clerk_user_id: userId, plan: item } } }
        : { payment_intent_data: { metadata: { clerk_user_id: userId, item } }, invoice_creation: { enabled: true } }),
    });

    return Response.json({ url: session.url });
  } catch (err) {
    console.error("Checkout failed", err);
    const message = err instanceof Error ? err.message : "unknown error";
    return Response.json({ error: `Could not start checkout: ${message.slice(0, 200)}` }, { status: 500 });
  }
}
