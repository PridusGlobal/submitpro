import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Pages and APIs that need a logged-in recruiter.
// Every API needs a login except Stripe's webhook (Stripe signs those requests instead) and the help bubble.
const isProtected = createRouteMatcher(["/dashboard(.*)", "/admin(.*)", "/api/(.*)"]);
const isPublicApi = createRouteMatcher(["/api/stripe/webhook"]);
// The website's help bubble: open to signed-out visitors, but still only from SubmitPro's own pages
const isOpenApi = createRouteMatcher(["/api/help", "/api/help/(.*)"]);
const isApi = createRouteMatcher(["/api/(.*)"]);

// Requests that change something must come from SubmitPro's own pages, not another website
function fromOtherSite(req: Request) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return false;
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") === "cross-site";
  try {
    return new URL(origin).host !== new URL(req.url).host;
  } catch {
    return true;
  }
}

const withClerk = clerkMiddleware(
  async (auth, req) => {
    if (isApi(req) && !isPublicApi(req) && fromOtherSite(req)) {
      return NextResponse.json({ error: "Requests from other websites are not allowed." }, { status: 403 });
    }
    if (isProtected(req) && !isPublicApi(req) && !isOpenApi(req)) {
      await auth.protect();
    }
  },
  // Signed-out visitors go to SubmitPro's own (dark) sign-in page
  { signInUrl: "/sign-in", signUpUrl: "/sign-up" },
);

// Preview copies of the site on Vercel have no sign-in keys. There, the public pages still work and
// everything behind a login is simply closed, instead of the whole site failing.
const hasClerkKeys = Boolean(process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default function proxy(req: NextRequest, ev: NextFetchEvent) {
  if (hasClerkKeys) return withClerk(req, ev);
  if (isProtected(req) && !isOpenApi(req)) {
    return new NextResponse("Not available on this preview.", { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|txt|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
