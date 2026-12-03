import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Pages and APIs that need a logged-in recruiter
const isProtected = createRouteMatcher(["/dashboard(.*)", "/api/submittal(.*)"]);

export default clerkMiddleware(
  async (auth, req) => {
    if (isProtected(req)) {
      await auth.protect();
    }
  },
  // Signed-out visitors go to SubmitPro's own (dark) sign-in page
  { signInUrl: "/sign-in", signUpUrl: "/sign-up" },
);

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|txt|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
