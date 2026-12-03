import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import Logo from "@/components/Logo";
import SubmittalBuilder from "./SubmittalBuilder";

export default function DashboardPage() {
  return (
    <>
      <nav className="nav no-print">
        <div className="wrap nav-inner">
          <Logo href="/dashboard" />
          <div className="nav-links">
            <Link href="/dashboard/billing" className="nav-signin">
              Plans &amp; billing
            </Link>
            <UserButton />
          </div>
        </div>
      </nav>
      <main className="wrap app-main">
        <SubmittalBuilder />
      </main>
    </>
  );
}
