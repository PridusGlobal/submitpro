import type Stripe from "stripe";
import { CATALOG, planFromLookupKey, stripe, type CatalogItem } from "@/lib/stripe";
import { getBilling, setBilling } from "@/lib/billing";

export const runtime = "nodejs";

// Stripe calls this URL whenever a payment, plan change or cancellation happens.
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook secret not set", { status: 500 });

  const body = await req.text();
  const signature = req.headers.get("stripe-signature") ?? "";
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(body, signature, secret);
  } catch (err) {
    console.error("Webhook signature check failed", err);
    return new Response("Bad signature", { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await handleCheckout(event.data.object as Stripe.Checkout.Session);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await syncSubscription(event.data.object as Stripe.Subscription);
        break;
      case "invoice.paid":
      case "invoice.payment_failed":
        await syncCustomerSubscriptions(customerIdOf((event.data.object as Stripe.Invoice).customer));
        break;
      default:
        break;
    }
  } catch (err) {
    console.error(`Webhook ${event.type} failed`, err);
    // A 500 makes Stripe retry later
    return new Response("Handler error", { status: 500 });
  }
  return Response.json({ received: true });
}

function customerIdOf(c: string | Stripe.Customer | Stripe.DeletedCustomer | null): string | null {
  if (!c) return null;
  return typeof c === "string" ? c : c.id;
}

async function userIdForCustomer(customerId: string | null): Promise<string | null> {
  if (!customerId) return null;
  const customer = await stripe().customers.retrieve(customerId);
  if (customer.deleted) return null;
  return customer.metadata?.clerk_user_id ?? null;
}

async function handleCheckout(session: Stripe.Checkout.Session) {
  const userId =
    session.metadata?.clerk_user_id || session.client_reference_id || (await userIdForCustomer(customerIdOf(session.customer)));
  if (!userId) return;

  if (session.mode === "payment") {
    // Prepaid pack: add credits once the payment has actually been collected
    if (session.payment_status !== "paid") return;
    const item = session.metadata?.item as CatalogItem | undefined;
    const entry = item ? CATALOG[item] : undefined;
    if (!entry || entry.kind !== "pack") return;
    const billing = await getBilling(userId);
    const done = billing.processedSessions ?? [];
    if (done.includes(session.id)) return; // already credited
    await setBilling(userId, {
      packCredits: (billing.packCredits ?? 0) + entry.credits,
      processedSessions: [...done, session.id].slice(-50),
      stripeCustomerId: billing.stripeCustomerId ?? customerIdOf(session.customer) ?? undefined,
    });
  } else if (session.mode === "subscription" && session.subscription) {
    const subId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
    await syncSubscription(await stripe().subscriptions.retrieve(subId), userId);
  }
}

async function syncSubscription(sub: Stripe.Subscription, knownUserId?: string) {
  const userId = knownUserId || sub.metadata?.clerk_user_id || (await userIdForCustomer(customerIdOf(sub.customer)));
  if (!userId) return;

  const item = sub.items.data[0];
  const plan = planFromLookupKey(item?.price?.lookup_key);
  const ended = sub.status === "canceled" || sub.status === "incomplete_expired";
  await setBilling(userId, {
    stripeCustomerId: customerIdOf(sub.customer) ?? undefined,
    subscriptionId: ended ? null : sub.id,
    plan: ended ? null : plan,
    status: sub.status,
    periodStart: item?.current_period_start ?? null,
    periodEnd: item?.current_period_end ?? null,
  });
}

async function syncCustomerSubscriptions(customerId: string | null) {
  if (!customerId) return;
  const subs = await stripe().subscriptions.list({ customer: customerId, status: "all", limit: 5 });
  // The newest subscription decides the customer's current plan
  const latest = subs.data.sort((a, b) => b.created - a.created)[0];
  if (latest) await syncSubscription(latest);
}
