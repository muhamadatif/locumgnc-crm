import { CheckCircle2, Database, KeyRound, Mail, Save, Server, TriangleAlert } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { mailConfigured } from "@/lib/mail";
import { changePassword, updateProfile } from "./actions";

export const metadata = { title: "Settings" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Administration</span>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Your account, security and the CRM connection status.</p>
        </div>
      </div>

      {params.saved === "profile" ? <div className="banner">Profile updated.</div> : null}
      {params.saved === "password" ? <div className="banner">Password changed.</div> : null}
      {params.error === "required" ? (
        <div className="banner warn">Name and a valid email address are required.</div>
      ) : null}
      {params.error === "duplicate" ? (
        <div className="banner warn">That email address is already used by another account.</div>
      ) : null}
      {params.error === "short" ? (
        <div className="banner warn">The new password must be at least 10 characters.</div>
      ) : null}
      {params.error === "mismatch" ? (
        <div className="banner warn">The new passwords do not match.</div>
      ) : null}
      {params.error === "current" ? (
        <div className="banner warn">Your current password is not correct.</div>
      ) : null}

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Your profile</h2>
              <p>Shown on applications you review.</p>
            </div>
          </div>
          <div className="card-body">
            <form action={updateProfile} className="stack">
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  name="name"
                  className="input"
                  defaultValue={user.name}
                  maxLength={200}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="input"
                  defaultValue={user.email}
                  maxLength={254}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="username">Username</label>
                <input
                  id="username"
                  className="input"
                  value={user.username}
                  readOnly
                  disabled
                />
                <small>Usernames are fixed. Ask another administrator if it needs to change.</small>
              </div>
              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  name="phone"
                  className="input"
                  defaultValue={user.phone ?? ""}
                  maxLength={60}
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  <Save size={14} /> Save profile
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Password</h2>
              <p>Use at least 10 characters.</p>
            </div>
          </div>
          <div className="card-body">
            <form action={changePassword} className="stack">
              <div className="field">
                <label htmlFor="current">Current password</label>
                <input
                  id="current"
                  name="current"
                  type="password"
                  className="input"
                  autoComplete="current-password"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="next">New password</label>
                <input
                  id="next"
                  name="next"
                  type="password"
                  className="input"
                  minLength={10}
                  autoComplete="new-password"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="confirm">Confirm new password</label>
                <input
                  id="confirm"
                  name="confirm"
                  type="password"
                  className="input"
                  minLength={10}
                  autoComplete="new-password"
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  <KeyRound size={14} /> Change password
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>

      <div className="grid-2 section-gap">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>System status</h2>
              <p>Environment this CRM is running against.</p>
            </div>
          </div>
          <div className="card-body">
            <div className="activity">
              <div className="activity-row">
                <span className={`activity-icon ${dbConfigured ? "green" : "red"}`}>
                  {dbConfigured ? <CheckCircle2 size={14} /> : <TriangleAlert size={14} />}
                </span>
                <div className="activity-body">
                  <strong>{dbConfigured ? "Neon database connected" : "Demo mode — no database"}</strong>
                  <p>
                    {dbConfigured
                      ? "Applications, jobs and settings are stored in Postgres."
                      : "Add DATABASE_URL to .env.local, then run the schema and seed scripts."}
                  </p>
                </div>
              </div>
              <div className="activity-row">
                <span className={`activity-icon ${mailConfigured ? "green" : "amber"}`}>
                  <Mail size={14} />
                </span>
                <div className="activity-body">
                  <strong>{mailConfigured ? "SMTP configured" : "SMTP not configured"}</strong>
                  <p>
                    {mailConfigured
                      ? "Acceptance and rejection emails will be sent."
                      : "Emails are logged to the server console until SMTP credentials are added."}
                  </p>
                </div>
              </div>
              <div className="activity-row">
                <span className="activity-icon">
                  <Server size={14} />
                </span>
                <div className="activity-body">
                  <strong>{process.env.APP_URL || "http://localhost:3000"}</strong>
                  <p>Public URL used in outbound email links.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Legacy data import</h2>
              <p>Moving from the old GoDaddy CRM.</p>
            </div>
          </div>
          <div className="card-body">
            <div className="activity">
              <div className="activity-row">
                <span className="activity-icon"><Database size={14} /></span>
                <div className="activity-body">
                  <strong>One command, repeatable</strong>
                  <p>
                    <code>npm run db:import</code> copies administrators, jobs, categories,
                    applications, referrals and testimonials from MySQL into Neon.
                  </p>
                </div>
              </div>
              <div className="activity-row">
                <span className="activity-icon green"><CheckCircle2 size={14} /></span>
                <div className="activity-body">
                  <strong>Safe to re-run</strong>
                  <p>
                    Records are matched on their legacy IDs, so running the import again updates
                    instead of duplicating. Run it once more immediately before cutover.
                  </p>
                </div>
              </div>
            </div>
            <div className="divider" />
            <p className="muted small">
              Set <code>MYSQL_*</code> values in <code>.env.local</code> and test against a copy of
              the live database first. Imported admin passwords keep working and are upgraded to
              modern hashes on first sign-in.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
