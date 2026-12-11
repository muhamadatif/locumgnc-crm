import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Eye,
  MapPin,
  Pencil,
  Power,
  Tags,
  Trash2,
} from "lucide-react";
import { getJob, listApplications, listTaxonomy } from "@/lib/repo";
import { formatDate, timeAgo } from "@/lib/format";
import { Avatar, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteJobAction, toggleJobStatus } from "../actions";

export const metadata = { title: "Vacancy" };

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; saved?: string }>;
}) {
  const { id } = await params;
  const { created, saved } = await searchParams;
  const jobId = Number(id);
  if (!Number.isFinite(jobId)) notFound();

  const job = await getJob(jobId);
  if (!job) notFound();

  const [categories, locations, positions, applications] = await Promise.all([
    listTaxonomy("category"),
    listTaxonomy("location"),
    listTaxonomy("position"),
    listApplications({ q: job.title, perPage: 8 }),
  ]);

  const label = (list: typeof categories, value: number | null) =>
    list.find((item) => item.id === value)?.label ?? "—";
  const related = applications.rows.filter(
    (application) => application.position.toLowerCase() === job.title.toLowerCase(),
  );
  const publicSite = process.env.PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  const publicJobUrl = publicSite ? `${publicSite}/vacancies/${job.id}` : null;

  return (
    <>
      <Link href="/jobs" className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }}>
        <ArrowLeft size={14} /> All vacancies
      </Link>

      {created ? <div className="banner">Vacancy published. It is now visible on the website.</div> : null}
      {saved ? <div className="banner">Changes saved.</div> : null}

      <div className="page-head">
        <div>
          <span className="eyebrow">Vacancy LG-JOB-{job.id}</span>
          <h1 className="page-title">{job.title}</h1>
          <p className="page-sub">
            Posted {timeAgo(job.jobDate ?? job.createdAt)} · {formatDate(job.jobDate ?? job.createdAt)}
          </p>
        </div>
        <div className="page-actions">
          <StatusBadge value={job.status} />
          <Link href={`/jobs/${job.id}/edit`} className="btn btn-secondary">
            <Pencil size={14} /> Edit
          </Link>
          <form action={toggleJobStatus}>
            <input type="hidden" name="id" value={job.id} />
            <input type="hidden" name="status" value={job.status === "open" ? "closed" : "open"} />
            <ConfirmButton
              className="btn btn-secondary"
              message={
                job.status === "open"
                  ? "Close this vacancy? It will stop showing on the website."
                  : "Reopen this vacancy and show it on the website?"
              }
            >
              <Power size={14} /> {job.status === "open" ? "Close" : "Reopen"}
            </ConfirmButton>
          </form>
          <form action={deleteJobAction}>
            <input type="hidden" name="id" value={job.id} />
            <ConfirmButton
              className="btn btn-danger"
              message="Delete this vacancy permanently? Applications are kept."
            >
              <Trash2 size={14} /> Delete
            </ConfirmButton>
          </form>
        </div>
      </div>

      <div className="detail-grid">
        <div className="stack">
          <section className="card">
            <div className="card-head">
              <div>
                <h2>Job description</h2>
                <p>As shown on the public site</p>
              </div>
              {publicJobUrl ? (
                <a
                  href={publicJobUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-ghost btn-sm"
                >
                  <Eye size={13} /> Public view
                </a>
              ) : (
                <Link href="/jobs" className="btn btn-ghost btn-sm">
                  <Eye size={13} /> Public view
                </Link>
              )}
            </div>
            <div className="card-body">
              {job.description ? (
                <div
                  className="prose"
                  dangerouslySetInnerHTML={{ __html: job.description }}
                />
              ) : (
                <p className="muted">No description has been added yet.</p>
              )}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h2>Applications for this vacancy</h2>
                <p>Matched on the role title</p>
              </div>
              <Link href={`/applications?q=${encodeURIComponent(job.title)}`} className="btn btn-ghost btn-sm">
                View all
              </Link>
            </div>
            <div className="card-body flush">
              {related.length === 0 ? (
                <p className="muted small" style={{ padding: 20 }}>
                  No applications have been received for this role yet.
                </p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Candidate</th>
                        <th>Status</th>
                        <th>Received</th>
                      </tr>
                    </thead>
                    <tbody>
                      {related.map((application) => (
                        <tr key={application.id}>
                          <td>
                            <Link href={`/applications/${application.id}`} className="cell-person">
                              <Avatar name={application.name} />
                              <span className="name-cell">
                                <strong>{application.name}</strong>
                                <span>{application.email}</span>
                              </span>
                            </Link>
                          </td>
                          <td><StatusBadge value={application.status} /></td>
                          <td className="muted nowrap">{timeAgo(application.submittedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <div className="card-head">
              <div>
                <h2>Vacancy summary</h2>
              </div>
            </div>
            <div className="card-body">
              <dl className="detail-list" style={{ gridTemplateColumns: "110px 1fr" }}>
                <dt><Tags size={12} /> Category</dt>
                <dd>{label(categories, job.categoryId)}</dd>
                <dt><MapPin size={12} /> Location</dt>
                <dd>{label(locations, job.locationId)}</dd>
                <dt>Position</dt>
                <dd>{label(positions, job.positionId)}</dd>
                <dt><CalendarDays size={12} /> Post date</dt>
                <dd>{formatDate(job.jobDate ?? job.createdAt)}</dd>
                <dt>Status</dt>
                <dd><StatusBadge value={job.status} /></dd>
              </dl>
            </div>
          </section>

          {job.picture ? (
            <section className="card">
              <div className="card-head">
                <div>
                  <h2>Featured image</h2>
                </div>
              </div>
              <div className="card-body">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={job.picture} alt="" style={{ borderRadius: 8 }} />
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );
}
