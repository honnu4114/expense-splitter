import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Splitwise · Shared expenses, sorted",
    template: "%s · Splitwise",
  },
  description: "Keep shared bills simple. Track group expenses, split costs, and settle up with friends.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="header">
          <div className="wrap head">
            <Link className="brand" href="/" aria-label="Splitwise home">
              <span className="brand-mark" aria-hidden="true">↗</span>
              <span>splitwise<span className="brand-dot">.</span></span>
            </Link>
            <nav className="nav" aria-label="Main navigation">
              <Link href="/groups">Your groups</Link>
              <Link className="hide" href="/groups/new">Create group</Link>
              <Link className="hide" href="/login">Sign in</Link>
              <span className="face" aria-label="Signed in as Maya Patel">MP</span>
            </nav>
          </div>
        </header>
        <div id="main-content">{children}</div>
        <footer className="wrap site-footer">
          <span>Made for the good times.</span>
          <span>Shared expenses, all in one place.</span>
          <Link href="/groups">Back to your groups</Link>
        </footer>
      </body>
    </html>
  );
}
