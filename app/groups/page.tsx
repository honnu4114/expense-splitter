"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Plus, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { getGroups } from "@/lib/data";
import { formatMoney } from "@/lib/ui";
import type { Group } from "@/lib/types";

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getGroups()
      .then((items) => { if (active) setGroups(items); })
      .catch(() => { if (active) setError("We couldn't load your groups. Please try again."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <main className="wrap page">
      <div className="between" style={{ alignItems: "end", marginBottom: 26 }}>
        <div>
          <div className="eyebrow">Your space</div>
          <h1 className="title">Your groups</h1>
          <p className="muted" style={{ margin: 0 }}>Good times are better when the math is taken care of.</p>
        </div>
        <Link href="/groups/new" className="btn"><Plus size={17} aria-hidden="true" />New group</Link>
      </div>

      {loading ? (
        <div className="grid two" aria-label="Loading groups" aria-busy="true">
          {[0, 1].map((item) => <div className="card" key={item} style={{ minHeight: 154, background: "#f0f2ee" }} />)}
        </div>
      ) : error ? (
        <section className="card" role="alert">
          <strong>Groups are unavailable</strong><p className="muted">{error}</p>
          <button className="btn secondary" type="button" onClick={() => {
            setError(null); setLoading(true);
            getGroups().then(setGroups).catch(() => setError("We couldn't load your groups. Please try again.")).finally(() => setLoading(false));
          }}>Try again</button>
        </section>
      ) : groups.length === 0 ? (
        <EmptyState title="Start your first group" description="Create a group to keep trip, meal, and home expenses together." action="Create a group" href="/groups/new" />
      ) : (
        <>
          <div className="between small muted" style={{ marginBottom: 13 }}>
            <span>{groups.length} {groups.length === 1 ? "group" : "groups"}</span>
            <span className="row" style={{ gap: 6 }}><Users size={15} aria-hidden="true" />Shared with friends</span>
          </div>
          <div className="grid two">{groups.map((group) => <GroupCard key={group.id} group={group} />)}</div>
        </>
      )}
    </main>
  );
}

function GroupCard({ group }: { group: Group }) {
  const balance = group.balances.find((item) => item.memberId === "maya")?.amount ?? 0;
  const memberLabel = group.members.length === 1 ? "member" : "members";
  const expenseLabel = group.expenses.length === 1 ? "expense" : "expenses";
  return (
    <Link href={"/groups/" + group.id} className="card group-card" aria-label={group.name + ", " + group.members.length + " " + memberLabel + ", balance " + formatMoney(balance, group.currency)}>
      <div className="between">
        <div className="row"><span aria-hidden="true" style={{ fontSize: 28 }}>{group.emoji}</span><div><strong>{group.name}</strong><div className="small muted" style={{ marginTop: 5 }}>{group.members.length} {memberLabel} · {group.expenses.length} {expenseLabel}</div></div></div>
        <ArrowRight size={18} aria-hidden="true" />
      </div>
      <div className="divider" />
      <div className="between">
        <div className="row" aria-label={group.members.map((member) => member.name).join(", ")}>
          {group.members.slice(0, 4).map((member) => <Avatar key={member.id} member={member} size={30} />)}
          {group.members.length > 4 && <span className="face" style={{ width: 30, height: 30 }}>+{group.members.length - 4}</span>}
        </div>
        <div style={{ textAlign: "right" }}><div className="small muted">Your balance</div><strong className={balance > 0 ? "positive" : balance < 0 ? "negative" : "muted"}>{balance > 0 ? "you are owed " : balance < 0 ? "you owe " : "settled "}{formatMoney(Math.abs(balance), group.currency)}</strong></div>
      </div>
    </Link>
  );
}
