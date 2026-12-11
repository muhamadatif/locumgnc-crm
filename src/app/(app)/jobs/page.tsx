import Link from "next/link";
import { BriefcaseBusiness, Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { listJobs, listTaxonomy } from "@/lib/repo";
import { formatDate } from "@/lib/format";
import { EmptyState, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteJobAction } from "./actions";

export const metadata = { title: "Vacancies" };

const statuses = ["all", "open", "closed", "draft"] as const;

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; deleted?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").slice(0, 200);
  const status = (statuses as readonly string[]).includes(params.status ?? "")
    ? (params.status as (typeof statuses)[number])
    : "all";

  const [allJobs, categories, locations, positions] = await Promise.all([
    listJobs(q),
    listTaxonomy("category"),
    listTaxonomy("location"),
    listTaxonomy("position"),
  ]);

  const jobs = status === "all" ? allJobs : allJobs.filter((job) => job.status === status);
  const label = (list: typeof categories, id: number | null) =>
    list.find((item) => item.id === id)?.label ?? "—";

  const counts = {
    all: allJobs.length,
    open: allJobs.filter((job) => job.status === "open").length,
    closed: allJobs.filter((job) => job.status === "closed").length,
    draft: allJobs.filter((job) => job.status === "draft").length,
  };

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Recruitment</span>
          <h1 className="page-title">Vacancies</h1>
          <p className="page-sub">
            Publish roles to the website, keep drafts private and close vacancies when they are
            filled.
          </p>
        </div>
        <div className="page-actions">
          <Link href="/jobs/new" className="btn btn-primary">
            <Plus size={15} /> New vacancy
          </Link>
        </div>
      </div>

      {params.deleted ? <div className="banner">Vacancy deleted.</div> : null}

      <section className="card">
        <div className="toolbar">
          <div className="tabs" role="tablist" aria-label="Vacancy status">
            {statuses.map((key) => {
              const query = new URLSearchParams();
              if (key !== "all") query.set("status", key);
              if (q) query.set("q", q);
              const suffix = query.toString();
              return (
                <Link
                  key={key}
                  href={suffix ? `/jobs?${suffix}` : "/jobs"}
                  className={`tab ${status === key ? "active" : ""}`}
                  role="tab"
                  aria-selected={status === key}
                >
                  {key === "all" ? "All" : key.charAt(0).toUpperCase() + key.slice(1)}
                  <span className="tab-count">{counts[key]}</span>
                </Link>
              );
            })}
          </div>
          <span className="spacer" />
          <form action="/jobs" method="get" className="search" role="search">
            {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search vacancy titles"
              aria-label="Search vacancies"
            />
          </form>
        </div>

        {jobs.length === 0 ? (
          <EmptyState icon={BriefcaseBusiness} title={q ? "No matching vacancies" : "No vacancies yet"}>
            {q ? (
              "Try another search term."
            ) : (
              <Link href="/jobs/new">Create your first vacancy</Link>
            )}
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vacancy</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Position</th>
                  <th>Posted</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <Link href={`/jobs/${job.id}`} className="name-cell" style={{ display: "block" }}>
                        <strong>{job.title}</strong>
                        <span>LG-JOB-{job.id}</span>
                      </Link>
                    </td>
                    <td>{label(categories, job.categoryId)}</td>
                    <td>{label(locations, job.locationId)}</td>
                    <td>{label(positions, job.positionId)}</td>
                    <td className="nowrap">{formatDate(job.jobDate ?? job.createdAt)}</td>
                    <td><StatusBadge value={job.status} /></td>
                    <td>
                      <div className="btn-group" style={{ justifyContent: "flex-end" }}>
                        <Link
                          href={`/jobs/${job.id}/edit`}
                          className="btn btn-secondary btn-sm btn-icon"
                          aria-label={`Edit ${job.title}`}
                        >
                          <Pencil size={13} />
                        </Link>
                        <Link
                          href={`/jobs/${job.id}`}
                          className="btn btn-ghost btn-sm btn-icon"
                          aria-label={`View ${job.title}`}
                        >
                          <Eye size={13} />
                        </Link>
                        <form action={deleteJobAction}>
                          <input type="hidden" name="id" value={job.id} />
                          <ConfirmButton
                            className="btn btn-danger btn-sm btn-icon"
                            message={`Delete "${job.title}"? This cannot be undone.`}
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
