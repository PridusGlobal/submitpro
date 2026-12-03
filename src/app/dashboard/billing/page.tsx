import AppNav from "@/components/AppNav";
import BillingPanel from "./BillingPanel";

export default function BillingPage() {
  return (
    <>
      <AppNav current="billing" />
      <main className="wrap app-main">
        <BillingPanel />
      </main>
    </>
  );
}
