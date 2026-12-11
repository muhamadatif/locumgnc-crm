import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ClipboardList,
  Inbox,
  MessageSquare,
  Plus,
  Sparkles,
  UserPlus,
  UserRound,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardStats, listApplications, listJobs, listReferrals } from "@/lib/repo";
import { firstName, formatDate, timeAgo } from "@/lib/format";
import { Avatar, EmptyState, StatusBadge } from "@/components/ui";

export const metadata = { title: "Dashboard" };

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage() {
  const user = await requireUser();
  const [stats, recent, jobs, referrals] = await Promise.all([
    getDashboardStats(),
    listApplications({ perPage: 6 }),
    listJobs(),
    listReferrals(),
  ]);

  const openJobs = jobs.filter((job) => job.status === "open").slice(0, 4);
  const maxWeekly = Math.max(1, ...stats.weekly.map((week) => week.value));
  const decided = stats.acceptedApplications + stats.rejectedApplications;
  const acceptedShare = decided ? Math.round((stats.acceptedApplications / decided) * 100) : 0;
  const rejectedShare = decided ? Math.round((stats.rejectedApplications / decided) * 100) : 0;
  const topPositionMax = Math.max(1, ...stats.topPositions.map((item) => item.value));

  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{today}</span>
          <h1 className="page-title">
            {greeting()}, {firstName(user.name)}.
          </h1>
          <p className="page-sub">
            {stats.newApplications > 0
              ? `You have ${stats.newApplications} new application${stats.newApplications === 1 ? "" : "s"} to review and ${openJobs.length} live vacancies.`
              : "Everything is up to date. Here is how the desk is performing."}
          </p>
        </div>
        <div className="page-actions">
          <Link href="/applications?status=new" className="btn btn-secondary">
            <Inbox size={15} />
            Review applications
          </Link>
          <Link href="/jobs/new" className="btn btn-primary">
            <Plus size={15} />
            New vacancy
          </Link>
        </div>
      </div>

      <section className="stat-grid" aria-label="Key figures">
        <article className="stat" style={{ ["--accent" as string]: "#075b86", ["--tint" as string]: "#e4eff5" }}>
          <div className="stat-top">
            <span className="stat-label">New applications</span>
            <span className="stat-icon"><Inbox size={15} /></span>
          </div>
          <div className="stat-value">{stats.newApplications}</div>
          <div className="stat-foot">
            <strong>{stats.totalApplications}</strong> total in the pipeline
          </div>
        </article>

        <article className="stat" style={{ ["--accent" as string]: "#1c6b52", ["--tint" as string]: "#e3f2ec" }}>
          <div className="stat-top">
            <span className="stat-label">Accepted</span>
            <span className="stat-icon"><CheckCircle2 size={15} /></span>
          </div>
          <div className="stat-value">{stats.acceptedApplications}</div>
          <div className="stat-foot">
            <strong>{acceptedShare}%</strong> of decided applications
          </div>
        </article>

        <article className="stat" style={{ ["--accent" as string]: "#9a5b06", ["--tint" as string]: "#fbefdc" }}>
          <div className="stat-top">
            <span className="stat-label">Open vacancies</span>
            <span className="stat-icon"><BriefcaseBusiness size={15} /></span>
          </div>
          <div className="stat-value">{stats.openJobs}</div>
          <div className="stat-foot">
            {jobs.length - stats.openJobs} closed or draft
          </div>
        </article>

        <article className="stat" style={{ ["--accent" as string]: "#c9242a", ["--tint" as string]: "#fdeaea" }}>
          <div className="stat-top">
            <span className="stat-label">Candidates</span>
            <span className="stat-icon"><UserRound size={15} /></span>
          </div>
          <div className="stat-value">{stats.candidates}</div>
          <div className="stat-foot">
            <strong>{stats.organisations}</strong> organisation requests
          </div>
        </article>
      </section>

      <div className="grid-main">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Applications over time</h2>
              <p>Weekly volume, last eight weeks</p>
            </div>
            <Link href="/applications" className="btn btn-ghost btn-sm">
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <div className="card-body">
            <div className="chart" role="img" aria-label="Weekly applications chart">
              {stats.weekly.map((week) => (
                <div className="bar-col" key={week.label}>
                  <span className="bar-value">{week.value}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ height: `${Math.max(4, (week.value / maxWeekly) * 100)}%` }}
                    />
                  </div>
                  <span className="bar-label">{week.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Decision mix</h2>
              <p>Accepted versus rejected</p>
            </div>
          </div>
          <div className="card-body">
            <div className="donut-wrap">
              <div
                className="donut"
                style={{
                  ["--accepted-end" as string]: `${acceptedShare}%`,
                  ["--rejected-end" as string]: `${acceptedShare + rejectedShare}%`,
                }}
                role="img"
                aria-label={`${acceptedShare}% accepted, ${rejectedShare}% rejected`}
              >
                <div className="donut-center">
                  <strong>{acceptedShare}%</strong>
                  <span>Accepted</span>
                </div>
              </div>
              <div className="legend">
                <div className="legend-row">
                  <span className="legend-dot" style={{ background: "#1c6b52" }} />
                  <span>Accepted</span>
                  <strong>{stats.acceptedApplications}</strong>
                </div>
                <div className="legend-row">
                  <span className="legend-dot" style={{ background: "#e93435" }} />
                  <span>Rejected</span>
                  <strong>{stats.rejectedApplications}</strong>
                </div>
                <div className="legend-row">
                  <span className="legend-dot" style={{ background: "#075b86" }} />
                  <span>Awaiting decision</span>
                  <strong>{stats.newApplications}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="grid-main section-gap">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Latest job applications</h2>
              <p>Newest candidates who applied for a vacancy</p>
            </div>
            <Link href="/applications" className="btn btn-ghost btn-sm">
              All applications <ArrowRight size={13} />
            </Link>
          </div>
          <div className="card-body flush">
            {recent.rows.length === 0 ? (
              <EmptyState icon={Inbox} title="No applications yet">
                Applications from the website will appear here automatically.
              </EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Received</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.rows.map((application) => (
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
                        <td className="truncate" style={{ maxWidth: 210 }}>
                          {application.position || "—"}
                        </td>
                        <td><StatusBadge value={application.status} /></td>
                        <td className="nowrap muted">{timeAgo(application.submittedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <div className="stack">
          <section className="card">
            <div className="card-head">
              <div>
                <h2>Most requested roles</h2>
                <p>By application volume</p>
              </div>
            </div>
            <div className="card-body">
              {stats.topPositions.length === 0 ? (
                <EmptyState icon={ClipboardList} title="No data yet" />
              ) : (
                <div className="rank-list">
                  {stats.topPositions.map((position) => (
                    <div className="rank-row" key={position.label}>
                      <div>
                        <div className="rank-meta">
                          <span className="truncate">{position.label}</span>
                          <strong>{position.value}</strong>
                        </div>
                        <div className="rank-track">
                          <div
                            className="rank-fill"
                            style={{ width: `${(position.value / topPositionMax) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h2>Live vacancies</h2>
                <p>Recently created</p>
              </div>
              <Link href="/jobs" className="btn btn-ghost btn-sm">
                Manage
              </Link>
            </div>
            <div className="card-body">
              {openJobs.length === 0 ? (
                <EmptyState icon={BriefcaseBusiness} title="No open vacancies" />
              ) : (
                <div className="activity">
                  {openJobs.map((job) => (
                    <div className="activity-row" key={job.id}>
                      <span className="activity-icon">
                        <BriefcaseBusiness size={14} />
                      </span>
                      <div className="activity-body">
                        <strong>
                          <Link href={`/jobs/${job.id}`}>{job.title}</Link>
                        </strong>
                        <p>{formatDate(job.jobDate ?? job.createdAt)}</p>
                      </div>
                      <StatusBadge value={job.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h2>People & enquiries</h2>
                <p>Not job applications</p>
              </div>
            </div>
            <div className="card-body">
              <div className="activity">
                <div className="activity-row">
                  <span className="activity-icon">
                    <UserRound size={14} />
                  </span>
                  <div className="activity-body">
                    <strong><Link href="/candidates">Candidates looking for work</Link></strong>
                    <p>Professionals who registered interest</p>
                  </div>
                  <strong>{stats.candidates}</strong>
                </div>
                <div className="activity-row">
                  <span className="activity-icon amber">
                    <Building2 size={14} />
                  </span>
                  <div className="activity-body">
                    <strong><Link href="/organisations">Organisation requests</Link></strong>
                    <p>Practices or organisations asking for staff</p>
                  </div>
                  <strong>{stats.organisations}</strong>
                </div>
                <div className="activity-row">
                  <span className="activity-icon green">
                    <MessageSquare size={14} />
                  </span>
                  <div className="activity-body">
                    <strong><Link href="/enquiries">General enquiries</Link></strong>
                    <p>Contact messages</p>
                  </div>
                  <strong>{stats.enquiries}</strong>
                </div>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h2>Referrals</h2>
                <p>{referrals.length} total</p>
              </div>
              <Link href="/referrals" className="btn btn-ghost btn-sm">
                View
              </Link>
            </div>
            <div className="card-body">
              {referrals.length === 0 ? (
                <EmptyState icon={UserPlus} title="No referrals yet" />
              ) : (
                <div className="activity">
                  {referrals.slice(0, 3).map((referral) => (
                    <div className="activity-row" key={referral.id}>
                      <span className="activity-icon green">
                        <Sparkles size={14} />
                      </span>
                      <div className="activity-body">
                        <strong>{referral.friendName || "New referral"}</strong>
                        <p>
                          Referred by {referral.yourName || "a candidate"} ·{" "}
                          {referral.position || "Any role"}
                        </p>
                        <time>{timeAgo(referral.createdAt)}</time>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
