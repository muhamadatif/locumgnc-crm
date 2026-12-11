import Link from "next/link";
import { Check, Eye, Inbox, Search } from "lucide-react";
import { listApplications } from "@/lib/repo";
import { applicationCvHref } from "@/lib/cv-storage";
import type { ApplicationStatus } from "@/lib/types";
import { formatDate, timeAgo } from "@/lib/format";
import { Avatar, EmptyState, Pagination, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { acceptApplication } from "./actions";

export const metadata = { title: "Job applications" };

const tabs: { key: ApplicationStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "new", label: "Awaiting review" },
  { key: "accepted", label: "Accepted" },
  { key: "rejected", label: "Rejected" },
];

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const status = (["new", "accepted", "rejected"] as const).includes(
    params.status as ApplicationStatus,
  )
    ? (params.status as ApplicationStatus)
    : "all";
  const q = (params.q ?? "").slice(0, 200);
  const page = Math.max(1, Number(params.page) || 1);

  const [current, all, newCount, accepted, rejected] = await Promise.all([
    listApplications({ status, q, page, perPage: 15 }),
    listApplications({ status: "all", q, perPage: 5 }),
    listApplications({ status: "new", q, perPage: 5 }),
    listApplications({ status: "accepted", q, perPage: 5 }),
    listApplications({ status: "rejected", q, perPage: 5 }),
  ]);

  const counts: Record<string, number> = {
    all: all.total,
    new: newCount.total,
    accepted: accepted.total,
    rejected: rejected.total,
  };

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Recruitment</span>
          <h1 className="page-title">Job applications</h1>
          <p className="page-sub">
            People who applied for a specific vacancy. Review them here, then accept or reject.
          </p>
        </div>
        <div className="page-actions">
          <Link href="/clients" className="btn btn-secondary">
            Registrations
          </Link>
        </div>
      </div>

      <section className="card">
        <div className="toolbar">
          <div className="tabs" role="tablist" aria-label="Application status">
            {tabs.map((tab) => {
              const href = new URLSearchParams();
              if (tab.key !== "all") href.set("status", tab.key);
              if (q) href.set("q", q);
              const suffix = href.toString();
              const active = status === tab.key;
              return (
                <Link
                  key={tab.key}
                  href={suffix ? `/applications?${suffix}` : "/applications"}
                  className={`tab ${active ? "active" : ""}`}
                  role="tab"
                  aria-selected={active}
                >
                  {tab.label}
                  <span className="tab-count">{counts[tab.key]}</span>
                </Link>
              );
            })}
          </div>
          <span className="spacer" />
          <form action="/applications" method="get" className="search" role="search">
            {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Name, email, phone or role"
              aria-label="Search applications"
            />
          </form>
          {q ? (
            <Link
              href={status === "all" ? "/applications" : `/applications?status=${status}`}
              className="btn btn-ghost btn-sm"
            >
              Clear
            </Link>
          ) : null}
        </div>

        {q ? (
          <div className="toolbar" style={{ paddingTop: 10, paddingBottom: 10 }}>
            <span className="pill">
              Search: <strong>{q}</strong>
            </span>
            <span className="muted small">{current.total} matching applications</span>
          </div>
        ) : null}

        {current.rows.length === 0 ? (
          <EmptyState icon={Inbox} title={q ? "No matching applications" : "No applications here"}>
            {q
              ? "Try a different name, email or role."
              : "New applications from the website will land in this list automatically."}
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Role applied for</th>
                  <th>Phone</th>
                  <th>CV</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {current.rows.map((application, index) => (
                  <tr key={application.id}>
                    <td>
                      <Link href={`/applications/${application.id}`} className="cell-person">
                        <Avatar
                          name={application.name}
                          tone={
                            application.status === "accepted"
                              ? "green"
                              : application.status === "rejected"
                                ? "red"
                                : ""
                          }
                        />
                        <span className="name-cell">
                          <strong>{application.name || "Unnamed applicant"}</strong>
                          <span>{application.email || "No email"}</span>
                        </span>
                      </Link>
                    </td>
                    <td style={{ maxWidth: 230 }}>
                      <span className="truncate" style={{ display: "block" }}>
                        {application.position || "—"}
                      </span>
                    </td>
                    <td className="nowrap">{application.phone || "—"}</td>
                    <td className="nowrap">
                      {application.cvUrl ? (
                        <a
                          href={applicationCvHref(application.cvUrl)}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="btn btn-ghost btn-sm"
                        >
                          View CV
                        </a>
                      ) : (
                        <span className="muted small">None</span>
                      )}
                    </td>
                    <td><StatusBadge value={application.status} /></td>
                    <td className="nowrap muted" title={formatDate(application.submittedAt)}>
                      {timeAgo(application.submittedAt)}
                    </td>
                    <td>
                      <div className="btn-group" style={{ justifyContent: "flex-end" }}>
                        {application.status === "new" ? (
                          <>
                            <form action={acceptApplication}>
                              <input type="hidden" name="id" value={application.id} />
                              <ConfirmButton
                                className="btn btn-success btn-sm"
                                message={`Accept ${application.name}? An acceptance email will be sent.`}
                              >
                                <Check size={13} />
                                Accept
                              </ConfirmButton>
                            </form>
                            <Link
                              href={`/applications/${application.id}`}
                              className="btn btn-danger btn-sm"
                            >
                              Reject
                            </Link>
                          </>
                        ) : null}
                        <Link
                          href={`/applications/${application.id}`}
                          className="btn btn-secondary btn-sm btn-icon"
                          aria-label={`View ${application.name}`}
                        >
                          <Eye size={13} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={current.page}
          pages={current.pages}
          total={current.total}
          perPage={current.perPage}
          basePath="/applications"
          params={{ status: status === "all" ? undefined : status, q: q || undefined }}
        />
      </section>
    </>
  );
}
