import AppNav from "@/components/AppNav";
import SubmittalBuilder from "./SubmittalBuilder";

export default function DashboardPage() {
  return (
    <>
      <AppNav current="new" />
      <main className="wrap app-main">
        <SubmittalBuilder />
      </main>
    </>
  );
}
