import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // mammoth (Word file reader) runs on the server only
  serverExternalPackages: ["mammoth"],
  // Don't advertise the framework in response headers
  poweredByHeader: false,
  // Never publish source maps of the browser code
  productionBrowserSourceMaps: false,

  // The old Vercel address can't sign anyone in (Clerk only works on submitpro.io),
  // so send visitors to the real site. APIs stay put: Stripe's webhook still calls this address.
  async redirects() {
    return [
      {
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: "submitpro-nine.vercel.app" }],
        destination: "https://www.submitpro.io/:path",
        permanent: true,
      },
    ];
  },

  // Browser safety rules sent with every page
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Other websites may not show SubmitPro inside a frame (stops click-tricking)
          { key: "X-Frame-Options", value: "DENY" },
          // Also: no plugins (object-src), and no changing where links and forms point (base-uri, form-action)
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
          },
          // Browsers must not guess file types
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Don't leak full page addresses to other sites
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // SubmitPro never needs the camera, microphone or location
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          // Always use HTTPS, including on subdomains
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
};

export default nextConfig;
