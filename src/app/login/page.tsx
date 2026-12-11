import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Activity, ArrowRight, Lock } from "lucide-react";
import { getCurrentUser, demoLoginEnabled, demoPassword } from "@/lib/auth";
import { safeNext } from "@/lib/safe-next";
import { login } from "./actions";

export const metadata: Metadata = { title: "Sign in" };

const messages: Record<string, string> = {
  invalid: "Those details do not match an active account.",
  missing: "Enter your email or username and password.",
  session: "Your session expired. Please sign in again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const user = await getCurrentUser();
  const { error, next } = await searchParams;
  const destination = safeNext(next);
  if (user) redirect(destination ?? "/");

  const demo = demoLoginEnabled();

  return (
    <main className="login-page">
      <section className="login-art">
        <div className="login-brand">
          <span className="brand-mark" aria-hidden="true">
            <Activity size={19} strokeWidth={2.2} />
          </span>
          <div className="brand-copy">
            <strong>LOCUM GNC</strong>
            <span>Recruitment CRM</span>
          </div>
        </div>

        <div className="login-art-copy">
          <h1>Every placement, from first application to signed contract.</h1>
          <p>
            One calm workspace for applications, vacancies, clients and referrals — built for
            the way Locum GNC actually works.
          </p>
        </div>

        <div className="login-stats">
          <div className="login-stat">
            <strong>Applications</strong>
            <span>Accept · reject · audit</span>
          </div>
          <div className="login-stat">
            <strong>Vacancies</strong>
            <span>Publish in seconds</span>
          </div>
          <div className="login-stat">
            <strong>Clients</strong>
            <span>One record per contact</span>
          </div>
        </div>
      </section>

      <section className="login-main">
        <div className="login-card">
          <span className="eyebrow">Secure access</span>
          <h2>Welcome back</h2>
          <p>Sign in to the Locum GNC recruitment workspace.</p>

          {error && messages[error] ? (
            <div className="banner warn" role="alert" style={{ marginBottom: 16 }}>
              {messages[error]}
            </div>
          ) : null}

          <form action={login}>
            {destination ? <input type="hidden" name="next" value={destination} /> : null}
            <div className="field">
              <label htmlFor="identifier">Email or username</label>
              <input
                id="identifier"
                name="identifier"
                className="input"
                type="text"
                autoComplete="username"
                placeholder="you@locumgnc.co.uk"
                required
                autoFocus
              />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                className="input"
                type="password"
                autoComplete="current-password"
                placeholder="Your password"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary">
              <Lock size={15} />
              Sign in
              <ArrowRight size={15} />
            </button>
          </form>

          {demo ? (
            <p className="login-hint">
              <strong>Demo mode.</strong> No database is connected, so the CRM is showing sample
              data and changes are not saved. Sign in with <code>admin</code> /{" "}
              <code>{demoPassword}</code>.
            </p>
          ) : null}

          <p className="login-foot">
            Access is restricted to Locum GNC staff. Contact the administrator if you need an
            account.
          </p>
        </div>
      </section>
    </main>
  );
}
