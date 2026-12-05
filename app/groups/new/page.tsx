"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Users } from "lucide-react";
import { createGroup } from "@/lib/data";

const groupSchema = z.object({
  name: z.string().trim().min(2, "Give your group a name.").max(60, "Keep the group name under 60 characters."),
  members: z.string().trim().min(2, "Add at least one member.").refine(
    (value) => value.split(",").some((name) => name.trim().length > 0),
    "Enter at least one member name.",
  ),
  currency: z.enum(["USD", "EUR", "GBP", "INR", "CAD"]),
});
type GroupFormValues = z.infer<typeof groupSchema>;

export default function NewGroupPage() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<GroupFormValues>({
    resolver: zodResolver(groupSchema),
    defaultValues: { currency: "USD" },
  });

  async function onSubmit(values: GroupFormValues) {
    setSubmitError(null);
    const members = values.members.split(",").map((name) => name.trim()).filter(Boolean);
    try {
      const group = await createGroup({ name: values.name, members, currency: values.currency });
      router.push("/groups/" + group.id);
    } catch {
      setSubmitError("We couldn't create the group just now. Please try again.");
    }
  }

  return (
    <main className="wrap page" style={{ maxWidth: 780 }}>
      <Link href="/groups" className="row small muted" style={{ marginBottom: 22, width: "fit-content" }}>
        <ArrowLeft size={15} aria-hidden="true" /> Back to groups
      </Link>
      <div className="row" style={{ alignItems: "flex-start", marginBottom: 24 }}>
        <span className="brand-mark" aria-hidden="true" style={{ width: 40, height: 40 }}><Users size={19} /></span>
        <div>
          <div className="eyebrow">Get together</div>
          <h1 className="title">Create a group</h1>
          <p className="muted" style={{ margin: 0 }}>Trips, dinners, housemates — make a space for it.</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="field">
          <label htmlFor="group-name">Group name</label>
          <input id="group-name" className="input" placeholder="e.g. Cabin weekend" aria-invalid={!!errors.name} aria-describedby={errors.name ? "group-name-error" : undefined} {...register("name")} />
          {errors.name && <span className="error" id="group-name-error" role="alert">{errors.name.message}</span>}
        </div>

        <div className="field">
          <label htmlFor="group-members">Members</label>
          <input id="group-members" className="input" placeholder="Alex Chen, Sam Rivera, Jordan Lee" aria-invalid={!!errors.members} aria-describedby={errors.members ? "group-members-error" : "members-help"} {...register("members")} />
          <span className="small muted" id="members-help">Enter names separated by commas. You can add more people later.</span>
          {errors.members && <span className="error" id="group-members-error" role="alert">{errors.members.message}</span>}
        </div>

        <div className="field">
          <label htmlFor="group-currency">Group currency</label>
          <select id="group-currency" className="input" {...register("currency")}>
            <option value="USD">USD · US Dollar</option>
            <option value="EUR">EUR · Euro</option>
            <option value="GBP">GBP · British Pound</option>
            <option value="INR">INR · Indian Rupee</option>
            <option value="CAD">CAD · Canadian Dollar</option>
          </select>
          <span className="small muted">Expenses in this group will use this currency.</span>
        </div>

        {submitError && <p className="error" role="alert">{submitError}</p>}
        <div className="between" style={{ justifyContent: "flex-end", marginTop: 24 }}>
          <Link href="/groups" className="btn secondary">Cancel</Link>
          <button className="btn" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating group…" : "Create group"}
          </button>
        </div>
      </form>
    </main>
  );
}
