import Link from "next/link";
import { KeyRound, Plus, ShieldCheck, Trash2, UserCog } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listUsers } from "@/lib/repo";
import { Avatar, EmptyState, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import {
  changeRoleAction,
  createTeamUser,
  deleteTeamUserAction,
  resetUserPasswordAction,
  toggleUserStatusAction,
} from "./actions";

export const metadata = { title: "Team" };

const roles = [
  { value: "admin", label: "Administrator" },
  { value: "consultant", label: "Consultant" },
  { value: "viewer", label: "Viewer" },
];

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{
    reset?: string;
    added?: string;
    saved?: string;
    deleted?: string;
    error?: string;
  }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const users = await listUsers();
  const resetUser = params.reset ? users.find((user) => user.id === Number(params.reset)) : undefined;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Administration</span>
          <h1 className="page-title">Team</h1>
          <p className="page-sub">
            Control who can access the CRM. Administrators manage everything; consultants run the
            desk; viewers can read but not change records.
          </p>
        </div>
        <div className="page-actions">
          <span className="pill"><ShieldCheck size={13} /> <strong>{users.length}</strong> accounts</span>
        </div>
      </div>

      {params.added ? <div className="banner">Team member added.</div> : null}
      {params.saved ? <div className="banner">Account updated.</div> : null}
      {params.deleted ? <div className="banner">Account deleted.</div> : null}
      {params.error === "required" ? (
        <div className="banner warn">
          Name, email, username and a password of at least 10 characters are required.
        </div>
      ) : null}
      {params.error === "duplicate" ? (
        <div className="banner warn">That email address or username is already in use.</div>
      ) : null}
      {params.error === "password" ? (
        <div className="banner warn">Passwords must be at least 10 characters.</div>
      ) : null}
      {params.error === "self" ? (
        <div className="banner warn">You cannot change your own role, status or delete yourself.</div>
      ) : null}

      <div className="grid-main">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Accounts</h2>
              <p>{users.filter((user) => user.status === "active").length} active</p>
            </div>
          </div>
          <div className="card-body flush">
            {users.length === 0 ? (
              <EmptyState icon={UserCog} title="No team members" />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Person</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <div className="cell-person">
                            <Avatar name={user.name || user.username} />
                            <span className="name-cell">
                              <strong>
                                {user.name || user.username}
                                {user.id === admin.id ? (
                                  <span className="type-tag" style={{ marginLeft: 6 }}>You</span>
                                ) : null}
                              </strong>
                              <span>{user.email} · @{user.username}</span>
                            </span>
                          </div>
                        </td>
                        <td>
                          {user.id === admin.id ? (
                            <StatusBadge value={user.role} />
                          ) : (
                            <form action={changeRoleAction} className="row" style={{ gap: 6 }}>
                              <input type="hidden" name="id" value={user.id} />
                              <select name="role" className="select" defaultValue={user.role} style={{ minHeight: 32, width: 132, padding: "4px 28px 4px 8px", fontSize: 12 }}>
                                {roles.map((role) => (
                                  <option key={role.value} value={role.value}>
                                    {role.label}
                                  </option>
                                ))}
                              </select>
                              <button type="submit" className="btn btn-secondary btn-sm">
                                Save
                              </button>
                            </form>
                          )}
                        </td>
                        <td><StatusBadge value={user.status} /></td>
                        <td>
                          <div className="btn-group" style={{ justifyContent: "flex-end" }}>
                            <Link
                              href={`/users?reset=${user.id}`}
                              className="btn btn-secondary btn-sm btn-icon"
                              aria-label={`Reset password for ${user.name}`}
                            >
                              <KeyRound size={13} />
                            </Link>
                            {user.id !== admin.id ? (
                              <>
                                <form action={toggleUserStatusAction}>
                                  <input type="hidden" name="id" value={user.id} />
                                  <input
                                    type="hidden"
                                    name="status"
                                    value={user.status === "active" ? "disabled" : "active"}
                                  />
                                  <ConfirmButton
                                    className="btn btn-ghost btn-sm"
                                    message={
                                      user.status === "active"
                                        ? `Disable ${user.name}'s account?`
                                        : `Re-enable ${user.name}'s account?`
                                    }
                                  >
                                    {user.status === "active" ? "Disable" : "Enable"}
                                  </ConfirmButton>
                                </form>
                                <form action={deleteTeamUserAction}>
                                  <input type="hidden" name="id" value={user.id} />
                                  <ConfirmButton
                                    className="btn btn-danger btn-sm btn-icon"
                                    message={`Delete ${user.name}'s account permanently?`}
                                  >
                                    <Trash2 size={13} />
                                  </ConfirmButton>
                                </form>
                              </>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <aside className="stack">
          {resetUser ? (
            <section className="card">
              <div className="card-head">
                <div>
                  <h2>Reset password</h2>
                  <p>{resetUser.name || resetUser.username}</p>
                </div>
                <Link href="/users" className="btn btn-ghost btn-sm">
                  Cancel
                </Link>
              </div>
              <div className="card-body">
                <form action={resetUserPasswordAction} className="stack">
                  <input type="hidden" name="id" value={resetUser.id} />
                  <div className="field">
                    <label htmlFor="reset-password">New password</label>
                    <input
                      id="reset-password"
                      name="password"
                      type="password"
                      className="input"
                      minLength={10}
                      autoComplete="new-password"
                      required
                    />
                    <small>At least 10 characters. Share it with them securely.</small>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      <KeyRound size={14} /> Set password
                    </button>
                  </div>
                </form>
              </div>
            </section>
          ) : (
            <section className="card">
              <div className="card-head">
                <div>
                  <h2>Add a team member</h2>
                  <p>They can sign in immediately.</p>
                </div>
              </div>
              <div className="card-body">
                <form action={createTeamUser} className="stack">
                  <div className="field">
                    <label htmlFor="name">Full name</label>
                    <input id="name" name="name" className="input" maxLength={200} required />
                  </div>
                  <div className="field">
                    <label htmlFor="email">Email</label>
                    <input id="email" name="email" type="email" className="input" maxLength={254} required />
                  </div>
                  <div className="field">
                    <label htmlFor="username">Username</label>
                    <input id="username" name="username" className="input" maxLength={100} required />
                  </div>
                  <div className="field">
                    <label htmlFor="role">Role</label>
                    <select id="role" name="role" className="select" defaultValue="consultant">
                      {roles.map((role) => (
                        <option key={role.value} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="password">Temporary password</label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      className="input"
                      minLength={10}
                      autoComplete="new-password"
                      required
                    />
                    <small>At least 10 characters. They should change it after signing in.</small>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      <Plus size={14} /> Add team member
                    </button>
                  </div>
                </form>
              </div>
            </section>
          )}

          <section className="card">
            <div className="card-body">
              <p className="muted small">
                <strong>Administrator:</strong> full access, including team and settings.
                <br />
                <strong>Consultant:</strong> applications, vacancies, clients and referrals.
                <br />
                <strong>Viewer:</strong> read-only access for reporting.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
