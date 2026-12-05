"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, Equal, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Avatar } from "@/components/ui/avatar";
import { getGroup, createExpense } from "@/lib/data";
import { formatMoney } from "@/lib/ui";
import type { Group, ExpenseShare } from "@/lib/types";

const expenseSchema = z.object({
  description: z.string().trim().min(2, "Add a short description.").max(100, "Keep the description under 100 characters."),
  amount: z.coerce.number().finite().positive("Amount must be greater than zero."),
  payerId: z.string().min(1, "Choose who paid."),
  splitType: z.enum(["equal", "custom"]),
});
type ExpenseFormValues = z.output<typeof expenseSchema>;

export default function NewExpensePage() {
  const { groupId } = useParams<{ groupId: string }>();
  const router = useRouter();
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [participants, setParticipants] = useState<string[]>([]);
  const [customShares, setCustomShares] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<z.input<typeof expenseSchema>, any, ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: { payerId: "maya", splitType: "equal" },
  });
  const splitType = watch("splitType");

  useEffect(() => {
    let active = true;
    getGroup(groupId)
      .then((result) => {
        if (!active) return;
        setGroup(result ?? null);
        setParticipants(result?.members.map((member) => member.id) ?? []);
      })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [groupId]);

  function toggleParticipant(memberId: string) {
    setParticipants((current) => current.includes(memberId) ? current.filter((id) => id !== memberId) : [...current, memberId]);
    setFormError(null);
  }

  async function onSubmit(values: ExpenseFormValues) {
    if (!group) return;
    setFormError(null);
    if (participants.length === 0) {
      setFormError("Choose at least one person to split this expense with.");
      return;
    }

    const shares = splitType === "equal"
      ? makeEqualShares(values.amount, participants)
      : participants.map((memberId) => ({ memberId, amount: Number(customShares[memberId]) }));

    if (splitType === "custom") {
      const allValid = participants.every((memberId) => {
        const value = customShares[memberId];
        return value !== undefined && value.trim() !== "" && Number.isFinite(Number(value)) && Number(value) >= 0;
      });
      if (!allValid) {
        setFormError("Enter a valid share for every selected participant.");
        return;
      }
      const totalCents = shares.reduce((total, share) => total + Math.round(share.amount * 100), 0);
      if (totalCents !== Math.round(values.amount * 100)) {
        setFormError("Custom shares must add up to the total amount.");
        return;
      }
    }

    try {
      const expense = await createExpense({
        groupId: group.id,
        description: values.description,
        amount: values.amount,
        payerId: values.payerId,
        participants,
        splitType,
        shares,
      });
      router.push("/groups/" + group.id + "/expenses/" + expense.id);
    } catch {
      setFormError("We couldn't save this expense. Please try again.");
    }
  }

  if (loading) return <main className="wrap page" aria-busy="true"><p className="muted">Loading group…</p></main>;
  if (loadError || !group) return <main className="wrap page"><section className="card" role="alert"><h1 className="title">Group unavailable</h1><p className="muted">We couldn't load this group. Return to the group list and try again.</p><Link href="/groups" className="btn secondary">Your groups</Link></section></main>;

  return (
    <main className="wrap page" style={{ maxWidth: 800 }}>
      <Link href={"/groups/" + group.id} className="row small muted" style={{ width: "fit-content", marginBottom: 20 }}><ArrowLeft size={15} aria-hidden="true" />Back to {group.name}</Link>
      <div className="eyebrow">{group.emoji} {group.name}</div>
      <h1 className="title">Add an expense</h1>
      <p className="muted" style={{ marginTop: 0, marginBottom: 22 }}>Add a bill and choose how to share it with the group.</p>

      <form className="card" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="field">
          <label htmlFor="expense-description">What was it for?</label>
          <input id="expense-description" className="input" placeholder="Dinner at the beach" autoComplete="off" aria-invalid={!!errors.description} aria-describedby={errors.description ? "description-error" : undefined} {...register("description")} />
          {errors.description && <span className="error" id="description-error" role="alert">{errors.description.message}</span>}
        </div>

        <div className="grid two">
          <div className="field">
            <label htmlFor="expense-amount">Amount ({group.currency})</label>
            <input id="expense-amount" className="input" type="number" inputMode="decimal" min="0.01" step="0.01" placeholder="0.00" aria-invalid={!!errors.amount} aria-describedby={errors.amount ? "amount-error" : undefined} {...register("amount")} />
            {errors.amount && <span className="error" id="amount-error" role="alert">{errors.amount.message}</span>}
          </div>
          <div className="field">
            <label htmlFor="expense-payer">Paid by</label>
            <select id="expense-payer" className="input" {...register("payerId")}>
              {group.members.map((member) => <option value={member.id} key={member.id}>{member.name}</option>)}
            </select>
          </div>
        </div>

        <fieldset style={{ border: 0, padding: 0, margin: "18px 0" }}>
          <legend style={{ fontSize: 14, fontWeight: 650, marginBottom: 10 }}>Split between</legend>
          <div className="grid two">
            {group.members.map((member) => (
              <label key={member.id} className="card participant-option" style={{ display: "flex", alignItems: "center", gap: 11, padding: "11px 13px", cursor: "pointer" }}>
                <input type="checkbox" checked={participants.includes(member.id)} onChange={() => toggleParticipant(member.id)} aria-label={"Include " + member.name} />
                <Avatar member={member} size={30} />
                <span style={{ fontSize: 14, fontWeight: 600 }}>{member.name}</span>
                {participants.includes(member.id) && <Check size={16} aria-hidden="true" style={{ marginLeft: "auto", color: "var(--green)" }} />}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset style={{ border: 0, padding: 0, margin: "22px 0 0" }}>
          <legend style={{ fontSize: 14, fontWeight: 650, marginBottom: 10 }}>How should it be split?</legend>
          <div className="grid two">
            <label className="card" style={{ display: "flex", alignItems: "flex-start", gap: 11, cursor: "pointer", background: splitType === "equal" ? "#f1f7ee" : "#fff", borderColor: splitType === "equal" ? "#8aaf76" : "var(--line)" }}>
              <input type="radio" value="equal" {...register("splitType")} />
              <span><strong className="row"><Equal size={17} aria-hidden="true" />Split equally</strong><span className="small muted" style={{ display: "block", marginTop: 4 }}>Everyone in the split pays the same share.</span></span>
            </label>
            <label className="card" style={{ display: "flex", alignItems: "flex-start", gap: 11, cursor: "pointer", background: splitType === "custom" ? "#f1f7ee" : "#fff", borderColor: splitType === "custom" ? "#8aaf76" : "var(--line)" }}>
              <input type="radio" value="custom" {...register("splitType")} />
              <span><strong>Custom shares</strong><span className="small muted" style={{ display: "block", marginTop: 4 }}>Enter the amount each person owes.</span></span>
            </label>
          </div>
        </fieldset>

        {splitType === "custom" && (
          <section className="card" style={{ marginTop: 18, background: "#fafbf9" }} aria-label="Custom participant shares">
            <div className="row" style={{ marginBottom: 6 }}><Users size={16} aria-hidden="true" /><strong>Each person's share</strong></div>
            {participants.length === 0 ? <p className="small muted">Select at least one person above to enter shares.</p> : participants.map((memberId) => {
              const member = group.members.find((item) => item.id === memberId);
              if (!member) return null;
              return <div className="field" key={memberId}><label htmlFor={"share-" + memberId}>{member.name} ({group.currency})</label><input id={"share-" + memberId} className="input" type="number" inputMode="decimal" min="0" step="0.01" placeholder="0.00" value={customShares[memberId] ?? ""} onChange={(event) => setCustomShares((current) => ({ ...current, [memberId]: event.target.value }))} /></div>;
            })}
          </section>
        )}

        {formError && <p className="error" role="alert" style={{ marginTop: 18 }}>{formError}</p>}
        <div className="between" style={{ justifyContent: "flex-end", marginTop: 24 }}>
          <Link href={"/groups/" + group.id} className="btn secondary">Cancel</Link>
          <button className="btn" type="submit" disabled={isSubmitting || participants.length === 0}>
            {isSubmitting ? "Saving expense…" : "Save expense"}
          </button>
        </div>
      </form>
    </main>
  );
}

function makeEqualShares(amount: number, memberIds: string[]): ExpenseShare[] {
  const totalCents = Math.round(amount * 100);
  const baseCents = Math.floor(totalCents / memberIds.length);
  const extraCents = totalCents % memberIds.length;
  return memberIds.map((memberId, index) => ({
    memberId,
    amount: (baseCents + (index < extraCents ? 1 : 0)) / 100,
  }));
}
