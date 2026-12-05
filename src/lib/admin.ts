import { currentUser } from "@clerk/nextjs/server";

// Who may open /admin: these verified email addresses, plus any listed in ADMIN_EMAILS
// (comma-separated) in Vercel's settings.
const OWNER_EMAILS = [
  "nithin@submitpro.io",
  "nithin@pridusglobal.com",
  "nithinmag@gmail.com",
  "nithininvest@gmail.com",
];

function adminEmails() {
  const extra = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...OWNER_EMAILS, ...extra]);
}

// True only for a signed-in user with a verified email on the list
export async function isSiteAdmin() {
  const user = await currentUser();
  if (!user) return false;
  const allowed = adminEmails();
  return user.emailAddresses.some(
    (e) => e.verification?.status === "verified" && allowed.has(e.emailAddress.toLowerCase()),
  );
}
