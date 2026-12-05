"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarDays, CircleDollarSign, Receipt, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { getGroup } from "@/lib/data";
import { formatMoney } from "@/lib/ui";
import type { Expense, Group } from "@/lib/types";

export default function ExpenseDetailsPage() {
  const { groupId, expenseId } = useParams<{ groupId: string; expenseId: string }>();
  const [group, setGroup] = useState<Group | null>(null);
  const [expense, setExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    getGroup(groupId)
      .then((result) => {
        if (!active) return;
        setGroup(result ?? null);
        setExpense(result?.expenses.find((item) => item.id === expenseId) ?? null);
      })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [groupId, expenseId]);

  if (loading) return <main className="wrap page" aria-busy="true"><p className="muted">Loading expense…</p></main>;
  if (loadError) return <main className="wrap page"><section className="card" role="alert"><h1 className="title">Expense unavailable</h1><p className="muted">We couldn't load this expense. Try returning to the group.</p><Link href={"/groups/" + groupId} className="btn secondary">Back to group</Link></section></main>;
  if (!group || !expense) return <main className="wrap page"><EmptyState title="Expense not found" description="This expense may no longer be available in the group." action="View your groups" href="/groups" /></main>;

  const payer = group.members.find((member) => member.id === expense.payerId);
  const expenseDate = new Date(expense.date + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <main className="wrap page" style={{ maxWidth: 790 }}>
      <Link href={"/groups/" + group.id} className="row small muted" style={{ width: "fit-content", marginBottom: 20 }}>
        <ArrowLeft size={15} aria-hidden="true" />Back to {group.name}
      </Link>

      <div className="between" style={{ alignItems: "end", marginBottom: 23 }}>
        <div><div className="eyebrow">{group.emoji} {group.name}</div><h1 className="title">{expense.description}</h1></div>
        <Link href={"/groups/" + group.id + "/expenses/new"} className="btn secondary"><Receipt size={16} aria-hidden="true" />Add another</Link>
      </div>

      <section className="card" aria-labelledby="expense-summary-title">
        <div className="between" style={{ alignItems: "flex-start" }}>
          <div><div className="eyebrow" id="expense-summary-title">Total amount</div><div className="money" style={{ fontSize: 36, marginTop: 9 }}>{formatMoney(expense.amount, group.currency)}</div></div>
          <span className="pill">{expense.category}</span>
        </div>

        <div className="divider" />
        <div className="grid two">
          <InfoItem icon={<CircleDollarSign size={17} aria-hidden="true" />} label="Paid by">
            {payer ? <span className="row"><Avatar member={payer} size={30} /><strong>{payer.name}</strong></span> : <strong>Group member</strong>}
          </InfoItem>
          <InfoItem icon={<CalendarDays size={17} aria-hidden="true" />} label="Date"><strong>{expenseDate}</strong></InfoItem>
          <InfoItem icon={<Receipt size={17} aria-hidden="true" />} label="Split type"><strong>{expense.splitType === "equal" ? "Equal split" : "Custom shares"}</strong></InfoItem>
          <InfoItem icon={<Users size={17} aria-hidden="true" />} label="Participants"><strong>{expense.participants.length} {expense.participants.length === 1 ? "person" : "people"}</strong></InfoItem>
        </div>

        <div className="divider" />
        <div className="between" style={{ marginBottom: 7 }}>
          <div><h2 style={{ fontSize: 18, margin: 0 }}>Each person's share</h2><p className="small muted" style={{ margin: "5px 0 0" }}>The split recorded for this expense.</p></div>
        </div>
        {expense.shares.length ? (
          <div>{expense.shares.map((share) => {
            const member = group.members.find((item) => item.id === share.memberId);
            if (!member) return null;
            return <div className="between" key={share.memberId} style={{ padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
              <div className="row"><Avatar member={member} size={32} /><div><strong className="small">{member.name}</strong><div className="small muted">{member.id === "maya" ? "You" : "Participant"}</div></div></div>
              <strong>{formatMoney(share.amount, group.currency)}</strong>
            </div>;
          })}</div>
        ) : (
          <p className="small muted">No share details were supplied for this expense.</p>
        )}
      </section>
    </main>
  );
}

function InfoItem({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return <div><div className="row small muted" style={{ marginBottom: 8 }}>{icon}{label}</div>{children}</div>;
}
