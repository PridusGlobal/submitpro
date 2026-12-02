import { auth } from "@clerk/nextjs/server";
import { stripe } from "@/lib/stripe";
import { getBilling } from "@/lib/billing";

export const runtime = "nodejs";

// Opens Stripe's Customer Portal: change plan, update card, see invoices, cancel
export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Please sign in first." }, { status: 401 });

  const billing = await getBilling(userId);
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
    const message = err instanceof Error ? err.message : "unknown error";
    return Response.json({ error: `Could not open billing: ${message.slice(0, 200)}` }, { status: 500 });
  }
}
