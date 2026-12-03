import { clerkClient } from "@clerk/nextjs/server";
import { SEATS, allowanceOf, getBillingFor, memberUsageOf } from "@/lib/billing";
import { currentAccount } from "@/lib/account";
import { rateLimited } from "@/lib/ratelimit";

export const runtime = "nodejs";

// Team admins: submittals per recruiter this billing period
export async function GET() {
  const { userId, orgId, isAdmin } = await currentAccount();
  if (!userId) return Response.json({ error: "Please sign in first." }, { status: 401 });
  const slow = await rateLimited([[`team:${userId}`, 60, 60]]);
  if (slow) return slow;
  if (!orgId) return Response.json({ error: "You're not working in a team." }, { status: 400 });
  if (!isAdmin) return Response.json({ error: "Only team admins can see usage by recruiter." }, { status: 403 });

  const client = await clerkClient();
  const [billing, members] = await Promise.all([
    getBillingFor({ kind: "org", id: orgId }),
    client.organizations.getOrganizationMembershipList({ organizationId: orgId, limit: 100 }),
  ]);
  const counts = memberUsageOf(billing);
  const allowance = allowanceOf(billing, { free: false });

  const rows = members.data.map((m) => {
    const u = m.publicUserData;
    const id = u?.userId ?? "";
    return {
      userId: id,
      name: [u?.firstName, u?.lastName].filter(Boolean).join(" ") || u?.identifier || "Recruiter",
      email: u?.identifier ?? "",
      imageUrl: u?.imageUrl ?? "",
      role: m.role === "org:admin" ? "Admin" : "Recruiter",
      used: counts[id] ?? 0,
    };
  });
  rows.sort((a, b) => b.used - a.used);

  return Response.json({
    rows,
    allowance,
    seats: allowance.plan ? SEATS[allowance.plan] : null,
    members: members.totalCount,
  });
}
