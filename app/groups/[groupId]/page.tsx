"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Plus, Receipt, Users } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Avatar } from "@/components/ui/avatar";
import { getGroup } from "@/lib/data";
import { formatMoney } from "@/lib/ui";
import type { Group, Member, SuggestedPayment } from "@/lib/types";

export default function GroupOverviewPage() {
  const { groupId } = useParams<{ groupId: string }>();
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    getGroup(groupId)
      .then((result) => { if (active) setGroup(result ?? null); })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [groupId]);

  if (loading) {
    return <main className="wrap page" aria-busy="true"><p className="muted">Loading group…</p></main>;
  }

  if (loadError) {
    return <main className="wrap page"><section className="card" role="alert"><h1 className="title">We couldn't load this group</h1><p className="muted">Please return to your groups and try again.</p><Link href="/groups" className="btn secondary">Your groups</Link></section></main>;
  }

  if (!group) {
    return <main className="wrap page"><EmptyState title="Group not found" description="This group may have been removed or the link may be incorrect." action="View your groups" href="/groups" /></main>;
  }

  const myBalance = group.balances.find((balance) => balance.memberId === "maya")?.amount ?? 0;
  const expenseHref = "/groups/" + group.id + "/expenses/new";
  const settlementHref = "/groups/" + group.id + "/settlements/new";

  return (
    <main className="wrap page">
      <div className="between" style={{ alignItems: "end", marginBottom: 26 }}>
        <div>
          <Link href="/groups" className="row small muted" style={{ width: "fit-content" }}><ArrowLeft size={15} aria-hidden="true" />Your groups</Link>
          <div className="eyebrow" style={{ marginTop: 18 }}>Group overview</div>
          <h1 className="title">{group.emoji} {group.name}</h1>
          <p className="muted" style={{ margin: 0 }}>{group.members.length} {group.members.length === 1 ? "member" : "members"} · shared expenses</p>
        </div>
        <Link className="btn lime" href={expenseHref}><Plus size={17} aria-hidden="true" />Add expense</Link>
      </div>

      <section className="grid three" aria-label="Group summary" style={{ marginBottom: 20 }}>
        <SummaryCard label="Your balance" value={formatMoney(myBalance, group.currency)} detail={myBalance > 0 ? "You are owed overall" : myBalance < 0 ? "You owe overall" : "You're all settled up"} valueClass={myBalance > 0 ? "positive" : myBalance < 0 ? "negative" : ""} />
        <SummaryCard label="Group expenses" value={String(group.expenses.length)} detail="Shared bills recorded" />
        <SummaryCard label="Suggested repayments" value={String(group.suggestedPayments.length)} detail="Ways to settle up" />
      </section>

      <div className="grid two">
        <section className="card" aria-labelledby="repayments-title">
          <div className="between">
            <div><h2 id="repayments-title" style={{ margin: 0, fontSize: 18 }}>Suggested repayments</h2><p className="small muted" style={{ margin: "5px 0 0" }}>See who pays whom to settle up.</p></div>
            <Link className="btn secondary" href={settlementHref}>Settle up<ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className="divider" />
          {group.suggestedPayments.length ? (
            <div>{group.suggestedPayments.map((payment, index) => <PaymentRow key={index} payment={payment} members={group.members} currency={group.currency} />)}</div>
          ) : (
            <p className="small muted" role="status">Everyone is settled up. Nice work! 🎉</p>
          )}
        </section>

        <section className="card" aria-labelledby="members-title">
          <div className="between"><div><h2 id="members-title" style={{ margin: 0, fontSize: 18 }}>Members</h2><p className="small muted" style={{ margin: "5px 0 0" }}>{group.members.length} {group.members.length === 1 ? "person" : "people"} in this group</p></div><Users size={18} aria-hidden="true" className="muted" /></div>
          <div style={{ marginTop: 10 }}>{group.members.map((member) => {
            const balance = group.balances.find((item) => item.memberId === member.id)?.amount ?? 0;
            return <MemberRow key={member.id} member={member} balance={balance} currency={group.currency} />;
          })}</div>
        </section>
      </div>

      <section style={{ marginTop: 24 }} aria-labelledby="expenses-title">
        <div className="between" style={{ marginBottom: 13 }}>
          <div><h2 id="expenses-title" style={{ margin: 0, fontSize: 20 }}>Recent expenses</h2><p className="small muted" style={{ margin: "4px 0 0" }}>Latest bills shared with this group.</p></div>
          <Link href={expenseHref} className="small">+ Add expense</Link>
        </div>
        {group.expenses.length ? (
          <div className="card" style={{ padding: "4px 20px" }}>
            {group.expenses.map((expense) => {
              const payer = group.members.find((member) => member.id === expense.payerId);
              return <Link key={expense.id} href={"/groups/" + group.id + "/expenses/" + expense.id} className="between" style={{ padding: "15px 0", borderBottom: "1px solid var(--line)" }}>
                <div className="row"><span className="brand-mark" style={{ background: "#edf5ef", color: "#176b4a" }}><Receipt size={17} aria-hidden="true" /></span><div><strong>{expense.description}</strong><div className="small muted" style={{ marginTop: 4 }}>{payer?.name ?? "A member"} paid · {formatDate(expense.date)} · {expense.category}</div></div></div>
                <div style={{ textAlign: "right", flex: "none" }}><strong>{formatMoney(expense.amount, group.currency)}</strong><div className="small muted">{expense.participants.length} split</div></div>
              </Link>;
            })}
          </div>
        ) : (
          <EmptyState title="No expenses yet" description="Add the first shared bill to start tracking this group." action="Add expense" href={expenseHref} />
        )}
      </section>
    </main>
  );
}

function SummaryCard({ label, value, detail, valueClass = "" }: { label: string; value: string; detail: string; valueClass?: string }) {
  return <section className="card"><div className="eyebrow">{label}</div><div className={"money " + valueClass} style={{ fontSize: 27, marginTop: 9 }}>{value}</div><div className="small muted" style={{ marginTop: 6 }}>{detail}</div></section>;
}

function PaymentRow({ payment, members, currency }: { payment: SuggestedPayment; members: Member[]; currency: string }) {
  const from = members.find((member) => member.id === payment.fromMemberId);
  const to = members.find((member) => member.id === payment.toMemberId);
  if (!from || !to) return null;
  return <div className="between" style={{ padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
    <div className="row"><Avatar member={from} size={32} /><div className="small"><strong>{from.name}</strong><span className="muted"> pays </span><strong>{to.name}</strong></div><Avatar member={to} size={32} /></div>
    <strong>{formatMoney(payment.amount, currency)}</strong>
  </div>;
}

function MemberRow({ member, balance, currency }: { member: Member; balance: number; currency: string }) {
  return <div className="between" style={{ padding: "9px 0" }}>
    <div className="row"><Avatar member={member} /><div><strong className="small">{member.name}</strong><div className="small muted">{member.id === "maya" ? "You" : member.email || "Group member"}</div></div></div>
    <strong className={balance > 0 ? "positive" : balance < 0 ? "negative" : "muted"}>{formatMoney(balance, currency)}</strong>
  </div>;
}

function formatDate(value: string) {
  return new Date(value + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
