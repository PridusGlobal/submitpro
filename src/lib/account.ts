import { auth, clerkClient } from "@clerk/nextjs/server";
import type { Holder } from "./billing";

// The signed-in recruiter and the team they're currently working in (if any)
export async function currentAccount() {
  const { userId, orgId, orgRole } = await auth();
  return { userId, orgId: orgId ?? null, isAdmin: orgRole === "org:admin" };
}

export async function teamName(orgId: string) {
  const client = await clerkClient();
  return (await client.organizations.getOrganization({ organizationId: orgId })).name;
}

export function holderMetadata(h: Holder): Record<string, string> {
  return h.kind === "org" ? { clerk_org_id: h.id } : { clerk_user_id: h.id };
}
