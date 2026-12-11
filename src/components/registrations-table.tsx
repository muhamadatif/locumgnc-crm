import Link from "next/link";
import { Search, Trash2 } from "lucide-react";
import { listRegistrations } from "@/lib/repo";
import { formatDate, timeAgo } from "@/lib/format";
import { applicationCvHref } from "@/lib/cv-storage";
import { Avatar, EmptyState, Pagination } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteRegistrationAction } from "@/app/(app)/clients/actions";

type Kind = "register" | "client" | "enquiry";

const copy: Record<
  Kind,
  {
    title: string;
    eyebrow: string;
    description: string;
    singular: string;
    emptyTitle: string;
    emptyBody: string;
    searchPlaceholder: string;
    positionLabel: string;
  }
> = {
  register: {
    title: "Candidates",
    eyebrow: "Recruitment",
    description:
      "Professionals who registered interest in work but did not apply for a specific vacancy.",
    singular: "candidate",
    emptyTitle: "No candidates yet",
    emptyBody: "Registrations from the Professionals form will appear here.",
    searchPlaceholder: "Name, email, phone or role",
    positionLabel: "Role / interest",
  },
  client: {
    title: "Organisation requests",
    eyebrow: "Recruitment",
    description:
      "Organisations asking for staff. These are staffing requests, not job applications from candidates.",
    singular: "request",
    emptyTitle: "No organisation requests yet",
    emptyBody: "Requests from the For Organisations form will appear here.",
    searchPlaceholder: "Name, email, phone or requirement",
    positionLabel: "Requirement",
  },
  enquiry: {
    title: "Enquiries",
    eyebrow: "Recruitment",
    description:
      "General contact messages that are not a job application, candidate registration or staffing request.",
    singular: "enquiry",
    emptyTitle: "No enquiries yet",
    emptyBody: "Messages from the contact form will appear here.",
    searchPlaceholder: "Name, email, phone or subject",
    positionLabel: "Subject",
  },
};

export async function RegistrationsTable({
  kind,
  searchParams,
}: {
  kind: Kind;
  searchParams: Promise<{ q?: string; page?: string; deleted?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").slice(0, 200);
  const page = Math.max(1, Number(params.page) || 1);
  const data = await listRegistrations({ type: kind, q, page, perPage: 20 });
  const meta = copy[kind];
  const basePath =
    kind === "register" ? "/candidates" : kind === "client" ? "/organisations" : "/enquiries";

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{meta.eyebrow}</span>
          <h1 className="page-title">{meta.title}</h1>
          <p className="page-sub">{meta.description}</p>
        </div>
        <div className="page-actions">
          <span className="pill">
            <strong>{data.total}</strong> {data.total === 1 ? meta.singular : `${meta.singular}s`}
          </span>
        </div>
      </div>

      {params.deleted ? <div className="banner">Record deleted.</div> : null}

      <section className="card">
        <div className="toolbar">
          <form action={basePath} method="get" className="search" role="search">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder={meta.searchPlaceholder}
              aria-label={`Search ${meta.title.toLowerCase()}`}
            />
          </form>
          {q ? (
            <Link href={basePath} className="btn btn-ghost btn-sm">
              Clear
            </Link>
          ) : null}
        </div>

        {data.rows.length === 0 ? (
          <EmptyState icon={Search} title={q ? "No matching records" : meta.emptyTitle}>
            {q ? "Try a different search." : meta.emptyBody}
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{kind === "client" ? "Contact / organisation" : "Name"}</th>
                  <th>{meta.positionLabel}</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>CV</th>
                  <th>Received</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="cell-person">
                        <Avatar name={row.name} tone={kind === "client" ? "amber" : ""} />
                        <span className="name-cell">
                          <strong>{row.name || "Unnamed"}</strong>
                          <span className="muted small">
                            {row.message
                              ? row.message.length > 90
                                ? `${row.message.slice(0, 90)}…`
                                : row.message
                              : "No message"}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td style={{ maxWidth: 240 }}>
                      <span className="truncate" style={{ display: "block" }}>
                        {row.position || "—"}
                      </span>
                    </td>
                    <td className="nowrap">{row.phone || "—"}</td>
                    <td className="nowrap">
                      {row.email ? (
                        <a href={`mailto:${row.email}`} className="btn btn-ghost btn-sm">
                          {row.email}
                        </a>
                      ) : (
                        <span className="muted small">—</span>
                      )}
                    </td>
                    <td className="nowrap">
                      {row.cvUrl ? (
                        <a
                          href={applicationCvHref(row.cvUrl)}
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
                    <td className="nowrap muted" title={formatDate(row.createdAt)}>
                      {timeAgo(row.createdAt)}
                    </td>
                    <td>
                      <div className="btn-group" style={{ justifyContent: "flex-end" }}>
                        <form action={deleteRegistrationAction}>
                          <input type="hidden" name="id" value={row.id} />
                          <input type="hidden" name="returnTo" value={basePath} />
                          <ConfirmButton
                            className="btn btn-danger btn-sm btn-icon"
                            message={`Delete this ${meta.singular}? This cannot be undone.`}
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

        <Pagination
          page={data.page}
          pages={data.pages}
          total={data.total}
          perPage={data.perPage}
          basePath={basePath}
          params={{ q: q || undefined }}
        />
      </section>
    </>
  );
}
