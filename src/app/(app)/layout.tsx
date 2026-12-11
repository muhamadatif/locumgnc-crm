import { requireUser } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { listApplications } from "@/lib/repo";
import { AppShell } from "@/components/app-shell";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireUser();

  let newApplications = 0;
  try {
    newApplications = (await listApplications({ status: "new", perPage: 5 })).total;
  } catch {
    newApplications = 0;
  }

  return (
    <AppShell user={user} newApplications={newApplications}>
      {!dbConfigured ? (
        <div className="banner info" role="status">
          <span>
            <strong>Demo mode.</strong> No database is connected. You are viewing sample data and
            any changes are temporary. Add <code>DATABASE_URL</code> to <code>.env.local</code> and
            run <code>npm run db:schema &amp;&amp; npm run db:seed</code> to go live.
          </span>
        </div>
      ) : null}
      {children}
    </AppShell>
  );
}
