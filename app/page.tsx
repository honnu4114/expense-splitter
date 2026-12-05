import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Receipt, Users, Wallet } from "lucide-react";

export default function HomePage() {
  return (
    <main className="wrap page">
      <section className="landing-hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">Shared plans, sorted</div>
            <h1 className="hero-title">Good times.<br /><span>No awkward math.</span></h1>
            <p>Trips, dinners, and little everyday moments are better together. Keep shared costs clear and settling up simple.</p>
            <div className="row" style={{ flexWrap: "wrap", marginTop: 23 }}>
              <Link href="/groups" className="btn lime">Open your groups <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link href="/groups/new" className="btn hero-secondary">Create a group</Link>
            </div>
            <div className="row small" style={{ flexWrap: "wrap", gap: 16, marginTop: 20, color: "rgba(246,249,237,.72)" }}>
              <span className="row" style={{ gap: 6 }}><Check size={14} aria-hidden="true" />Clear splits</span>
              <span className="row" style={{ gap: 6 }}><Check size={14} aria-hidden="true" />Easy settle ups</span>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-orbit" />
            <article className="hero-preview">
              <div className="between">
                <span className="hero-preview-label">Your group</span>
                <span className="hero-chip"><Users size={13} /> 4 friends</span>
              </div>
              <h2>Coast weekend</h2>
              <div className="row" style={{ marginBottom: 15 }}>
                <span className="face">MP</span><span className="face">AC</span><span className="face">SR</span><span className="face">JL</span>
              </div>
              <div className="hero-preview-row"><span>Recent expense<small>Beach house · Split evenly</small></span><Receipt size={18} /></div>
              <div className="hero-preview-row"><span>Repayments<small>Everyone knows where they stand</small></span><ArrowUpRight size={18} /></div>
            </article>
          </div>
        </div>
      </section>

      <section style={{ marginTop: 48 }}>
        <div className="between" style={{ alignItems: "end", marginBottom: 18 }}>
          <div><div className="eyebrow">Made for real life</div><h2 style={{ margin: "8px 0 0", fontSize: "clamp(23px, 3vw, 30px)", letterSpacing: "-.04em" }}>Everything shared, in one calm place.</h2></div>
          <Link className="row small" href="/groups">Explore groups <ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
        <div className="grid three">
          <article className="card feature-card"><span className="feature-icon"><Users size={19} aria-hidden="true" /></span><h3 style={{ margin: "17px 0 7px", letterSpacing: "-.025em" }}>Groups that fit your life</h3><p className="small muted" style={{ lineHeight: 1.65, margin: 0 }}>Keep a weekend away, dinner club, or home expenses neatly together.</p></article>
          <article className="card feature-card"><span className="feature-icon"><Receipt size={19} aria-hidden="true" /></span><h3 style={{ margin: "17px 0 7px", letterSpacing: "-.025em" }}>Splits that feel fair</h3><p className="small muted" style={{ lineHeight: 1.65, margin: 0 }}>Choose who joined in, then split evenly or enter custom shares.</p></article>
          <article className="card feature-card"><span className="feature-icon"><Wallet size={19} aria-hidden="true" /></span><h3 style={{ margin: "17px 0 7px", letterSpacing: "-.025em" }}>Settle without the guesswork</h3><p className="small muted" style={{ lineHeight: 1.65, margin: 0 }}>See clear repayment suggestions and record when you have settled.</p></article>
        </div>
      </section>

      <section className="between card" style={{ marginTop: 22, padding: "24px 27px", background: "linear-gradient(120deg, #eaf1df, #f7f5e9)" }}>
        <div><div style={{ fontWeight: 800, fontSize: 18, letterSpacing: "-.03em" }}>Make room for the good part.</div><div className="small muted" style={{ marginTop: 5 }}>Start a group and add the first shared expense.</div></div>
        <Link href="/groups/new" className="btn">Create your group <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
    </main>
  );
}
