import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import Logo from "@/components/Logo";
import BillingPanel from "./BillingPanel";

export default function BillingPage() {
  return (
    <>
      <nav className="nav">
        <div className="wrap nav-inner">
          <Logo href="/dashboard" />
          <div className="nav-links">
            <Link href="/dashboard" className="nav-signin">
              New submittal
            </Link>
            <UserButton />
          </div>
        </div>
      </nav>
      <main className="wrap app-main">
        <BillingPanel />
      </main>
    </>
  );
}
