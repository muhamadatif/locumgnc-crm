import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Download,
  Mail,
  Phone,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { getApplication } from "@/lib/repo";
import { applicationCvHref } from "@/lib/cv-storage";
import { formatDate, formatDateTime, timeAgo } from "@/lib/format";
import { Avatar, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import {
  acceptApplication,
  deleteApplicationAction,
  rejectApplication,
  reopenApplicationAction,
} from "../actions";

export const metadata = { title: "Application" };

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const applicationId = Number(id);
  if (!Number.isFinite(applicationId)) notFound();

  const application = await getApplication(applicationId);
  if (!application) notFound();

  const cvHref = applicationCvHref(application.cvUrl);

  return (
    <>
      <Link href="/applications" className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }}>
        <ArrowLeft size={14} /> All applications
      </Link>

      <div className="page-head">
        <div>
          <span className="eyebrow">Application LG-{application.id}</span>
          <h1 className="page-title">{application.name || "Unnamed applicant"}</h1>
          <p className="page-sub">
            {application.position || "No role specified"} · applied{" "}
            {timeAgo(application.submittedAt)} · {formatDate(application.submittedAt)}
          </p>
        </div>
        <div className="page-actions">
          <StatusBadge value={application.status} />
          <span className="pill">
            Source: <strong>{application.type}</strong>
          </span>
        </div>
      </div>

      <div className="detail-grid">
        <div className="stack">
          <section className="card">
            <div className="card-head">
              <div>
                <h2>Candidate details</h2>
                <p>Contact information supplied with the application</p>
              </div>
              <Avatar name={application.name} size="lg" />
            </div>
            <div className="card-body">
              <dl className="detail-list">
                <dt>Full name</dt>
                <dd>{application.name || "—"}</dd>
                <dt>Email</dt>
                <dd>
                  {application.email ? (
                    <a href={`mailto:${application.email}`}>{application.email}</a>
                  ) : (
                    "—"
                  )}
                </dd>
                <dt>Phone</dt>
                <dd>
                  {application.phone ? (
                    <a href={`tel:${application.phone.replace(/\s+/g, "")}`}>{application.phone}</a>
                  ) : (
                    "—"
                  )}
                </dd>
                <dt>Role applied for</dt>
                <dd>{application.position || "—"}</dd>
                <dt>Received</dt>
                <dd>{formatDateTime(application.submittedAt)}</dd>
                <dt>Candidate message</dt>
                <dd>
                  {application.message ? (
                    <span className="prose" style={{ whiteSpace: "pre-wrap" }}>
                      {application.message}
                    </span>
                  ) : (
                    <span className="muted">No message supplied.</span>
                  )}
                </dd>
              </dl>

              <div className="divider" />

              <div className="row between wrap">
                <div className="row">
                  <a href={`mailto:${application.email}`} className="btn btn-secondary btn-sm">
                    <Mail size={14} /> Email candidate
                  </a>
                  {application.phone ? (
                    <a
                      href={`tel:${application.phone.replace(/\s+/g, "")}`}
                      className="btn btn-secondary btn-sm"
                    >
                      <Phone size={14} /> Call
                    </a>
                  ) : null}
                </div>
                {cvHref ? (
                  <a
                    href={cvHref}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn-primary btn-sm"
                  >
                    <Download size={14} /> Download CV
                  </a>
                ) : (
                  <span className="muted small">No CV attached</span>
                )}
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h2>Decision history</h2>
                <p>Every change is recorded with a timestamp</p>
              </div>
            </div>
            <div className="card-body">
              <div className="timeline">
                <div className="timeline-item">
                  <strong>Application received</strong>
                  <span>{formatDateTime(application.submittedAt)}</span>
                </div>
                {application.decidedAt ? (
                  <div className="timeline-item">
                    <strong>
                      Marked {application.status}
                      {application.decisionReason ? ` — ${application.decisionReason}` : ""}
                    </strong>
                    <span>{formatDateTime(application.decidedAt)}</span>
                  </div>
                ) : (
                  <div className="timeline-item">
                    <strong>Awaiting a decision</strong>
                    <span>No action has been taken yet</span>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="card" id="decision">
            <div className="card-head">
              <div>
                <h2>{application.status === "new" ? "Make a decision" : "Decision recorded"}</h2>
                <p>
                  {application.status === "new"
                    ? "Accepting emails the candidate and the applications inbox."
                    : `This application is ${application.status}.`}
                </p>
              </div>
            </div>
            <div className="card-body">
              {application.status === "new" ? (
                <>
                  <form action={acceptApplication} style={{ marginBottom: 18 }}>
                    <input type="hidden" name="id" value={application.id} />
                    <ConfirmButton
                      className="btn btn-primary"
                      message={`Accept ${application.name}? An acceptance email will be sent.`}
                    >
                      <Check size={15} /> Accept application
                    </ConfirmButton>
                  </form>

                  <div className="divider" />

                  <form action={rejectApplication}>
                    <input type="hidden" name="id" value={application.id} />
                    <div className="field">
                      <label htmlFor="reason">Reason for rejection (optional)</label>
                      <textarea
                        id="reason"
                        name="reason"
                        className="textarea"
                        rows={3}
                        maxLength={1000}
                        placeholder="Shared with the candidate in the rejection email…"
                      />
                      <small>Keep it factual and respectful — the candidate receives this.</small>
                    </div>
                    <div className="form-actions">
                      <ConfirmButton
                        className="btn btn-danger"
                        message={`Reject ${application.name}? A rejection email will be sent.`}
                      >
                        <X size={15} /> Reject application
                      </ConfirmButton>
                    </div>
                  </form>
                </>
              ) : (
                <>
                  <dl className="detail-list" style={{ gridTemplateColumns: "110px 1fr" }}>
                    <dt>Status</dt>
                    <dd><StatusBadge value={application.status} /></dd>
                    <dt>Decided</dt>
                    <dd>{formatDateTime(application.decidedAt)}</dd>
                    <dt>Reason</dt>
                    <dd>{application.decisionReason || "—"}</dd>
                  </dl>
                  <div className="divider" />
                  <div className="row wrap">
                    <form action={reopenApplicationAction}>
                      <input type="hidden" name="id" value={application.id} />
                      <ConfirmButton
                        className="btn btn-secondary btn-sm"
                        message="Reopen this application and move it back to awaiting review?"
                      >
                        <RotateCcw size={13} /> Reopen
                      </ConfirmButton>
                    </form>
                    <form action={deleteApplicationAction}>
                      <input type="hidden" name="id" value={application.id} />
                      <ConfirmButton
                        className="btn btn-danger btn-sm"
                        message="Delete this application permanently? This cannot be undone."
                      >
                        <Trash2 size={13} /> Delete
                      </ConfirmButton>
                    </form>
                  </div>
                </>
              )}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h2>Quick facts</h2>
              </div>
            </div>
            <div className="card-body">
              <div className="activity">
                <div className="activity-row">
                  <span className="activity-icon"><CalendarDays size={14} /></span>
                  <div className="activity-body">
                    <strong>Received {timeAgo(application.submittedAt)}</strong>
                    <p>{formatDate(application.submittedAt)}</p>
                  </div>
                </div>
                <div className="activity-row">
                  <span className="activity-icon"><Mail size={14} /></span>
                  <div className="activity-body">
                    <strong>{application.email || "No email"}</strong>
                    <p>Preferred contact by email</p>
                  </div>
                </div>
                <div className="activity-row">
                  <span className="activity-icon"><Phone size={14} /></span>
                  <div className="activity-body">
                    <strong>{application.phone || "No phone number"}</strong>
                    <p>Mobile on file</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
