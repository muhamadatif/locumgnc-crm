import Link from "next/link";
import { Search, Share2, Trash2, UserPlus } from "lucide-react";
import { listReferrals } from "@/lib/repo";
import { formatDate, timeAgo } from "@/lib/format";
import { Avatar, EmptyState } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteReferralAction } from "./actions";

export const metadata = { title: "Referrals" };

export default async function ReferralsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; deleted?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").slice(0, 200);
  const referrals = await listReferrals(q);

  const thisMonth = referrals.filter((referral) => {
    const date = new Date(referral.createdAt);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Recruitment</span>
          <h1 className="page-title">Referrals</h1>
          <p className="page-sub">
            Candidate recommendations submitted by clinicians and colleagues through the website.
          </p>
        </div>
        <div className="page-actions">
          <span className="pill"><Share2 size={13} /> <strong>{referrals.length}</strong> total</span>
          <span className="pill"><UserPlus size={13} /> <strong>{thisMonth}</strong> this month</span>
        </div>
      </div>

      {params.deleted ? <div className="banner">Referral deleted.</div> : null}

      <section className="card">
        <div className="toolbar">
          <span className="muted small">
            Each referral links a referrer to the person they recommended.
          </span>
          <span className="spacer" />
          <form action="/referrals" method="get" className="search" role="search">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Referrer, candidate or role"
              aria-label="Search referrals"
            />
          </form>
          {q ? (
            <Link href="/referrals" className="btn btn-ghost btn-sm">
              Clear
            </Link>
          ) : null}
        </div>

        {referrals.length === 0 ? (
          <EmptyState icon={UserPlus} title={q ? "No matching referrals" : "No referrals yet"}>
            {q ? "Try a different search." : "Referral submissions from the website will appear here."}
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Referred candidate</th>
                  <th>Referred by</th>
                  <th>Role of interest</th>
                  <th>Contact</th>
                  <th>CV</th>
                  <th>Received</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {referrals.map((referral) => (
                  <tr key={referral.id}>
                    <td>
                      <div className="cell-person">
                        <Avatar name={referral.friendName} tone="green" />
                        <span className="name-cell">
                          <strong>{referral.friendName || "Unnamed"}</strong>
                          <span>{referral.friendEmail || "No email"}</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="name-cell">
                        <strong>{referral.yourName || "—"}</strong>
                        <span>{referral.yourEmail || "No email"}</span>
                      </span>
                    </td>
                    <td style={{ maxWidth: 200 }}>
                      <span className="truncate" style={{ display: "block" }}>
                        {referral.position || "—"}
                      </span>
                    </td>
                    <td className="nowrap">
                      {referral.friendPhone || referral.yourPhone || "—"}
                    </td>
                    <td className="nowrap">
                      {referral.cvUrl ? (
                        <a
                          href={referral.cvUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="btn btn-ghost btn-sm"
                        >
                          View
                        </a>
                      ) : (
                        <span className="muted small">None</span>
                      )}
                    </td>
                    <td className="nowrap muted" title={formatDate(referral.createdAt)}>
                      {timeAgo(referral.createdAt)}
                    </td>
                    <td>
                      <div className="btn-group" style={{ justifyContent: "flex-end" }}>
                        <form action={deleteReferralAction}>
                          <input type="hidden" name="id" value={referral.id} />
                          <ConfirmButton
                            className="btn btn-danger btn-sm btn-icon"
                            message={`Delete the referral for ${referral.friendName}?`}
                          >
                            <Trash2 size={13} />
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
