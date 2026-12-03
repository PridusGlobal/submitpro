import type { Metadata } from "next";
import AppNav from "@/components/AppNav";
import TeamPanel from "./TeamPanel";

export const metadata: Metadata = { title: "Team — SubmitPro" };

export default function TeamPage() {
  return (
    <>
      <AppNav current="team" />
      <main className="wrap app-main">
        <TeamPanel />
      </main>
    </>
  );
}
