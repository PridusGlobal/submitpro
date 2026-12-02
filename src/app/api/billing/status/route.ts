import { auth } from "@clerk/nextjs/server";
import { allowanceOf, getBilling } from "@/lib/billing";

export const runtime = "nodejs";

// Plan and usage summary shown on the dashboard
export async function GET() {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Please sign in first." }, { status: 401 });
  const billing = await getBilling(userId);
  return Response.json({ allowance: allowanceOf(billing), hasCustomer: !!billing.stripeCustomerId });
}
