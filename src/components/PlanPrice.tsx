import { money, perMonth } from "@/lib/plans";

// Price block for one plan. Yearly shows the per-month cost, the old monthly price struck out,
// what is billed today and how much is saved.
export default function PlanPrice({ monthly, yearly, show }: { monthly: number; yearly: number; show: "month" | "year" }) {
  if (show === "month") {
    return (
      <>
        <div className="amt">
          {money(monthly)}
          <small>a month</small>
        </div>
        <span className="bill-note">Billed monthly. Cancel any time.</span>
      </>
    );
  }
  const saved = monthly * 12 - yearly;
  return (
    <>
      <div className="was">
        <s>{money(monthly)} a month</s>
      </div>
      <div className="amt">
        {perMonth(yearly)}
        <small>a month</small>
      </div>
      <span className="bill-note">
        {money(yearly)} billed yearly · <strong className="saved">you save {money(saved)}</strong>
      </span>
    </>
  );
}
