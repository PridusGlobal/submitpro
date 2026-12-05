import Link from "next/link";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";
import Logo from "@/components/Logo";

// Header for signed-in pages: logo, team switcher, page links, account menu
export default function AppNav({ current }: { current?: "new" | "team" | "billing" }) {
  const links = [
    { id: "new", href: "/dashboard", label: "New submittal" },
    { id: "team", href: "/dashboard/team", label: "Team" },
    { id: "billing", href: "/dashboard/billing", label: "Plans & billing" },
  ] as const;
  return (
    <nav className="nav no-print">
      <div className="wrap nav-inner">
        <div className="nav-left">
          <Logo href="/dashboard" />
          <OrganizationSwitcher
            hidePersonal={false}
            afterCreateOrganizationUrl="/dashboard/team"
            afterSelectOrganizationUrl="/dashboard"
            afterSelectPersonalUrl="/dashboard"
            organizationProfileUrl="/dashboard/team"
            organizationProfileMode="navigation"
            createOrganizationMode="modal"
            appearance={{ elements: { rootBox: "org-switch" } }}
          />
        </div>
        <div className="nav-links">
          {links.map((l) => (
            <Link key={l.id} href={l.href} className={`nav-signin${current === l.id ? " active" : ""}`} aria-current={current === l.id ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
          <UserButton />
        </div>
      </div>
    </nav>
  );
}
