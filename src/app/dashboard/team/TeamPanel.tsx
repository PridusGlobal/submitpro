"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CreateOrganization, OrganizationProfile, useOrganization } from "@clerk/nextjs";

type Row = { userId: string; name: string; email: string; imageUrl: string; role: string; used: number };
type Usage = {
  rows: Row[];
  allowance: { plan: string | null; planName: string; planLimit: number; planUsed: number; packCredits: number; periodEnd: number | null };
  seats: number | null;
  members: number;
};

export default function TeamPanel() {
  const { isLoaded, organization, membership } = useOrganization();
  const isAdmin = membership?.role === "org:admin";
  const [usage, setUsage] = useState<Usage | null>(null);
  const [usageError, setUsageError] = useState("");

  useEffect(() => {
    if (!organization || !isAdmin) return;
    fetch("/api/team/usage")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Could not load usage.");
        setUsage(d);
      })
      .catch((e) => setUsageError(e instanceof Error ? e.message : "Could not load usage."));
  }, [organization, isAdmin]);

  if (!isLoaded) return <div className="team"><p className="sub-small">Loading your team…</p></div>;

  // Working on a personal account: offer to create a team
  if (!organization) {
    return (
      <div className="team">
        <h1>Set up your team</h1>
        <p className="lead-sm">
          Create a team for your agency, then invite your recruiters. Everyone gets their own login, and the team shares
          one plan, one allowance and your agency&apos;s name and logo. Team plans include up to 10 recruiters on Team
          and up to 20 on Agency.
        </p>
        <div className="team-create">
          <CreateOrganization routing="hash" afterCreateOrganizationUrl="/dashboard/team" />
        </div>
      </div>
    );
  }

  const a = usage?.allowance;
  return (
    <div className="team">
      <h1>{organization.name}</h1>
      <p className="lead-sm">
        {isAdmin
          ? "Invite recruiters, set who's an admin, and change your team name and logo. The logo and name appear on every submittal your team creates."
          : "You're a recruiter on this team. Submittals you create use the team's plan and show the team's name and logo. Ask an admin to change team settings."}
      </p>

      {isAdmin && (
        <section className="team-usage glass">
          <div className="team-usage-head">
            <div>
              <div className="field-label">Team plan</div>
              <div className="billing-plan">{a ? a.planName : "…"}</div>
              {a && (
                <div className="sub-small">
                  {a.plan
                    ? `${a.planUsed} of ${a.planLimit} submittals used this month`
                    : "No team plan yet. Recruiters use their own free or personal allowance until you choose one."}
                  {a.packCredits > 0 && ` · ${a.packCredits} prepaid submittals left`}
                  {usage?.seats ? ` · ${usage.members} of ${usage.seats} recruiter seats` : ""}
                </div>
              )}
            </div>
            <Link className="btn ghost" href="/dashboard/billing">
              {a?.plan ? "Manage plan" : "Choose a team plan"}
            </Link>
          </div>

          {usageError && <p className="error">{usageError}</p>}
          {usage && (
            <table className="usage-table">
              <caption>Submittals by recruiter this month</caption>
              <thead>
                <tr>
                  <th scope="col">Recruiter</th>
                  <th scope="col">Role</th>
                  <th scope="col" className="num">Submittals</th>
                </tr>
              </thead>
              <tbody>
                {usage.rows.map((r) => (
                  <tr key={r.userId}>
                    <td>
                      <div className="who-cell">
                        {/* eslint-disable-next-line @next/next/no-img-element -- small avatar from Clerk */}
                        {r.imageUrl && <img src={r.imageUrl} alt="" width={28} height={28} />}
                        <div>
                          <div>{r.name}</div>
                          <div className="sub-small">{r.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{r.role}</td>
                    <td className="num">{r.used}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      <section className="team-profile">
        <OrganizationProfile routing="hash" afterLeaveOrganizationUrl="/dashboard" />
      </section>
    </div>
  );
}
