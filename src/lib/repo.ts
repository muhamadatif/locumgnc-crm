import { dbConfigured, execute, one, rows } from "./db";
import {
  demoApplications,
  demoContent,
  demoJobs,
  demoReferrals,
  demoRegistrations,
  demoTaxonomy,
  demoTestimonials,
  demoUsers,
} from "./demo";
import type {
  Application,
  ApplicationStatus,
  ContentBlock,
  DashboardStats,
  Job,
  Paged,
  Referral,
  Registration,
  TaxonomyItem,
  TaxonomyType,
  Testimonial,
  User,
} from "./types";

const iso = (value: unknown): string =>
  value instanceof Date ? value.toISOString() : String(value ?? "");

const isoOrNull = (value: unknown): string | null =>
  value ? iso(value) : null;

function mapApplication(row: Record<string, unknown>): Application {
  return {
    id: Number(row.id),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    phone: String(row.phone ?? ""),
    position: String(row.position ?? ""),
    cvUrl: String(row.cv_url ?? ""),
    message: String(row.message ?? ""),
    type: String(row.type ?? "apply"),
    status: row.status as ApplicationStatus,
    submittedAt: iso(row.submitted_at),
    decidedAt: isoOrNull(row.decided_at),
    decisionReason: row.decision_reason ? String(row.decision_reason) : null,
    jobId: row.job_id ? Number(row.job_id) : null,
  };
}

function mapJob(row: Record<string, unknown>): Job {
  return {
    id: Number(row.id),
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    picture: row.picture ? String(row.picture) : null,
    categoryId: row.category_id ? Number(row.category_id) : null,
    locationId: row.location_id ? Number(row.location_id) : null,
    positionId: row.position_id ? Number(row.position_id) : null,
    jobDate: row.job_date ? iso(row.job_date).slice(0, 10) : null,
    status: String(row.status ?? "open"),
    createdAt: iso(row.created_at),
  };
}

function mapRegistration(row: Record<string, unknown>): Registration {
  return {
    id: Number(row.id),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    phone: String(row.phone ?? ""),
    position: String(row.position ?? ""),
    message: String(row.message ?? ""),
    type: String(row.type ?? "register"),
    cvUrl: String(row.cv_url ?? ""),
    createdAt: iso(row.created_at),
  };
}

function mapReferral(row: Record<string, unknown>): Referral {
  return {
    id: Number(row.id),
    yourName: String(row.your_name ?? ""),
    friendName: String(row.friend_name ?? ""),
    yourEmail: String(row.your_email ?? ""),
    friendEmail: String(row.friend_email ?? ""),
    yourPhone: String(row.your_phone ?? ""),
    friendPhone: String(row.friend_phone ?? ""),
    position: String(row.position ?? ""),
    cvUrl: String(row.cv_url ?? ""),
    message: String(row.message ?? ""),
    createdAt: iso(row.created_at),
  };
}

function mapTaxonomy(row: Record<string, unknown>): TaxonomyItem {
  return {
    id: Number(row.id),
    label: String(row.label ?? ""),
    type: row.type as TaxonomyType,
    usage: row.usage === undefined ? undefined : Number(row.usage),
  };
}

function mapTestimonial(row: Record<string, unknown>): Testimonial {
  return {
    id: Number(row.id),
    name: String(row.name ?? ""),
    role: String(row.role ?? ""),
    quote: String(row.quote ?? ""),
    picture: row.picture ? String(row.picture) : null,
    createdAt: iso(row.created_at),
  };
}

function mapContent(row: Record<string, unknown>): ContentBlock {
  return {
    id: Number(row.id),
    title: String(row.title ?? ""),
    body: String(row.body ?? ""),
    type: row.type as ContentBlock["type"],
    createdAt: iso(row.created_at),
  };
}

function mapUser(row: Record<string, unknown>): User {
  return {
    id: Number(row.id),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    username: String(row.username ?? ""),
    role: row.role as User["role"],
    status: String(row.status ?? "active"),
    phone: String(row.phone ?? ""),
  };
}

/* -------------------------------------------------------------------------- */
/* Applications                                                               */
/* -------------------------------------------------------------------------- */

export interface ApplicationFilters {
  status?: ApplicationStatus | "all";
  q?: string;
  page?: number;
  perPage?: number;
}

export async function listApplications(
  filters: ApplicationFilters = {},
): Promise<Paged<Application>> {
  const page = Math.max(1, Number(filters.page) || 1);
  const perPage = Math.min(100, Math.max(5, Number(filters.perPage) || 15));
  const q = filters.q?.trim() ?? "";
  const status = filters.status ?? "all";

  if (!dbConfigured) {
    let list = demoApplications.slice();
    if (status !== "all") list = list.filter((a) => a.status === status);
    if (q) {
      const needle = q.toLowerCase();
      list = list.filter((a) =>
        [a.name, a.email, a.position, a.phone]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      );
    }
    list.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    const total = list.length;
    return {
      rows: list.slice((page - 1) * perPage, page * perPage),
      total,
      page,
      perPage,
      pages: Math.max(1, Math.ceil(total / perPage)),
    };
  }

  const conditions = ["type = 'apply'"];
  const params: unknown[] = [];

  if (status !== "all") {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }
  if (q) {
    params.push(`%${q}%`);
    const i = params.length;
    conditions.push(
      `(name ILIKE $${i} OR email ILIKE $${i} OR position ILIKE $${i} OR phone ILIKE $${i})`,
    );
  }

  const where = `WHERE ${conditions.join(" AND ")}`;
  const countRow = await one<{ total: string }>(
    `SELECT COUNT(*)::text AS total FROM applications ${where}`,
    params,
  );
  const total = Number(countRow?.total ?? 0);

  params.push(perPage, (page - 1) * perPage);
  const data = await rows(
    `SELECT * FROM applications ${where}
     ORDER BY submitted_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );

  return {
    rows: data.map(mapApplication),
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getApplication(id: number): Promise<Application | null> {
  if (!dbConfigured) {
    return demoApplications.find((a) => a.id === id) ?? null;
  }
  const row = await one(`SELECT * FROM applications WHERE id = $1`, [id]);
  return row ? mapApplication(row) : null;
}

export async function decideApplication(
  id: number,
  status: "accepted" | "rejected",
  reason: string | null,
  userId: number | null,
): Promise<Application | null> {
  if (!dbConfigured) {
    const item = demoApplications.find((a) => a.id === id);
    if (!item) return null;
    item.status = status;
    item.decisionReason = reason;
    item.decidedAt = new Date().toISOString();
    return { ...item };
  }

  const row = await one(
    `UPDATE applications
        SET status = $1,
            decision_reason = $2,
            decided_at = now(),
            decided_by = $3
      WHERE id = $4
      RETURNING *`,
    [status, reason, userId, id],
  );
  return row ? mapApplication(row) : null;
}

export async function reopenApplication(id: number): Promise<void> {
  if (!dbConfigured) {
    const item = demoApplications.find((a) => a.id === id);
    if (item) {
      item.status = "new";
      item.decidedAt = null;
      item.decisionReason = null;
    }
    return;
  }
  await execute(
    `UPDATE applications
        SET status = 'new', decision_reason = NULL, decided_at = NULL
      WHERE id = $1`,
    [id],
  );
}

export async function deleteApplication(id: number): Promise<void> {
  if (!dbConfigured) {
    const index = demoApplications.findIndex((a) => a.id === id);
    if (index >= 0) demoApplications.splice(index, 1);
    return;
  }
  await execute(`DELETE FROM applications WHERE id = $1`, [id]);
}

/* -------------------------------------------------------------------------- */
/* Jobs                                                                        */
/* -------------------------------------------------------------------------- */

export async function listJobs(q = ""): Promise<Job[]> {
  if (!dbConfigured) {
    const needle = q.trim().toLowerCase();
    return demoJobs
      .filter((j) => !needle || j.title.toLowerCase().includes(needle))
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const params: unknown[] = [];
  let where = "";
  if (q.trim()) {
    params.push(`%${q.trim()}%`);
    where = `WHERE j.title ILIKE $1`;
  }

  const data = await rows(
    `SELECT j.* FROM jobs j ${where} ORDER BY j.created_at DESC`,
    params,
  );
  return data.map(mapJob);
}

export async function getJob(id: number): Promise<Job | null> {
  if (!dbConfigured) return demoJobs.find((j) => j.id === id) ?? null;
  const row = await one(`SELECT * FROM jobs WHERE id = $1`, [id]);
  return row ? mapJob(row) : null;
}

export interface JobInput {
  title: string;
  description: string;
  categoryId: number | null;
  locationId: number | null;
  positionId: number | null;
  jobDate: string | null;
  status: string;
  picture?: string | null;
}

export async function createJob(input: JobInput): Promise<number> {
  if (!dbConfigured) {
    const id = Math.max(0, ...demoJobs.map((j) => j.id)) + 1;
    demoJobs.unshift({
      id,
      title: input.title,
      description: input.description,
      picture: input.picture ?? null,
      categoryId: input.categoryId,
      locationId: input.locationId,
      positionId: input.positionId,
      jobDate: input.jobDate,
      status: input.status,
      createdAt: new Date().toISOString(),
    });
    return id;
  }

  const row = await one<{ id: string }>(
    `INSERT INTO jobs
       (title, description, picture, category_id, location_id, position_id, job_date, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [
      input.title,
      input.description,
      input.picture ?? null,
      input.categoryId,
      input.locationId,
      input.positionId,
      input.jobDate,
      input.status,
    ],
  );
  return Number(row?.id ?? 0);
}

export async function updateJob(id: number, input: JobInput): Promise<void> {
  if (!dbConfigured) {
    const job = demoJobs.find((j) => j.id === id);
    if (!job) return;
    Object.assign(job, {
      title: input.title,
      description: input.description,
      categoryId: input.categoryId,
      locationId: input.locationId,
      positionId: input.positionId,
      jobDate: input.jobDate,
      status: input.status,
      ...(input.picture !== undefined ? { picture: input.picture } : {}),
    });
    return;
  }

  await execute(
    `UPDATE jobs
        SET title = $1,
            description = $2,
            picture = COALESCE($3, picture),
            category_id = $4,
            location_id = $5,
            position_id = $6,
            job_date = $7,
            status = $8,
            updated_at = now()
      WHERE id = $9`,
    [
      input.title,
      input.description,
      input.picture ?? null,
      input.categoryId,
      input.locationId,
      input.positionId,
      input.jobDate,
      input.status,
      id,
    ],
  );
}

export async function deleteJob(id: number): Promise<void> {
  if (!dbConfigured) {
    const index = demoJobs.findIndex((j) => j.id === id);
    if (index >= 0) demoJobs.splice(index, 1);
    return;
  }
  await execute(`DELETE FROM jobs WHERE id = $1`, [id]);
}

/* -------------------------------------------------------------------------- */
/* Taxonomy (categories, locations, position types)                           */
/* -------------------------------------------------------------------------- */

export async function listTaxonomy(type: TaxonomyType): Promise<TaxonomyItem[]> {
  if (!dbConfigured) {
    const jobsKey =
      type === "category"
        ? "categoryId"
        : type === "location"
          ? "locationId"
          : "positionId";
    return demoTaxonomy
      .filter((t) => t.type === type)
      .map((t) => ({
        ...t,
        usage: demoJobs.filter(
          (j) => (j as unknown as Record<string, unknown>)[jobsKey] === t.id,
        ).length,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  const data = await rows(
    `SELECT t.*,
            CASE t.type
              WHEN 'category' THEN (SELECT COUNT(*) FROM jobs j WHERE j.category_id = t.id)
              WHEN 'location' THEN (SELECT COUNT(*) FROM jobs j WHERE j.location_id = t.id)
              ELSE (SELECT COUNT(*) FROM applications a WHERE a.position = t.label)
            END::int AS usage
       FROM taxonomy t
      WHERE t.type = $1
      ORDER BY t.label`,
    [type],
  );
  return data.map(mapTaxonomy);
}

export async function createTaxonomy(
  label: string,
  type: TaxonomyType,
): Promise<void> {
  if (!dbConfigured) {
    const id = Math.max(0, ...demoTaxonomy.map((t) => t.id)) + 1;
    demoTaxonomy.push({ id, label, type, usage: 0 });
    return;
  }
  await execute(`INSERT INTO taxonomy (label, type) VALUES ($1, $2)`, [
    label,
    type,
  ]);
}

export async function updateTaxonomy(id: number, label: string): Promise<void> {
  if (!dbConfigured) {
    const item = demoTaxonomy.find((t) => t.id === id);
    if (item) item.label = label;
    return;
  }
  await execute(`UPDATE taxonomy SET label = $1 WHERE id = $2`, [label, id]);
}

export async function deleteTaxonomy(id: number): Promise<void> {
  if (!dbConfigured) {
    const index = demoTaxonomy.findIndex((t) => t.id === id);
    if (index >= 0) demoTaxonomy.splice(index, 1);
    return;
  }
  await execute(`DELETE FROM taxonomy WHERE id = $1`, [id]);
}

/* -------------------------------------------------------------------------- */
/* Registrations (clients / candidates)                                       */
/* -------------------------------------------------------------------------- */

export async function listRegistrations(
  options: {
    type?: "register" | "client" | "enquiry" | "all";
    q?: string;
    page?: number;
    perPage?: number;
  } = {},
): Promise<Paged<Registration>> {
  const q = options.q?.trim() ?? "";
  const type = options.type ?? "all";
  const safePage = Math.max(1, Number(options.page) || 1);
  const safePerPage = Math.min(100, Math.max(5, Number(options.perPage) || 15));

  if (!dbConfigured) {
    let list = demoRegistrations
      .filter((r) => r.type !== "apply")
      .filter((r) => (type === "all" ? true : r.type === type))
      .filter((r) =>
        q
          ? [r.name, r.email, r.position, r.phone]
              .join(" ")
              .toLowerCase()
              .includes(q.toLowerCase())
          : true,
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const total = list.length;
    return {
      rows: list.slice((safePage - 1) * safePerPage, safePage * safePerPage),
      total,
      page: safePage,
      perPage: safePerPage,
      pages: Math.max(1, Math.ceil(total / safePerPage)),
    };
  }

  const params: unknown[] = [];
  const conditions = ["type <> 'apply'"];

  if (type !== "all") {
    params.push(type);
    conditions.push(`type = $${params.length}`);
  }

  if (q) {
    params.push(`%${q}%`);
    conditions.push(
      `(name ILIKE $${params.length} OR email ILIKE $${params.length} OR position ILIKE $${params.length} OR phone ILIKE $${params.length})`,
    );
  }

  const where = `WHERE ${conditions.join(" AND ")}`;

  const totalRow = await one<{ total: string }>(
    `SELECT COUNT(*)::text AS total FROM applications ${where}`,
    params,
  );
  const total = Number(totalRow?.total ?? 0);

  params.push(safePerPage, (safePage - 1) * safePerPage);
  const data = await rows(
    `SELECT * FROM applications ${where}
     ORDER BY submitted_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );

  return {
    rows: data.map(mapRegistration),
    total,
    page: safePage,
    perPage: safePerPage,
    pages: Math.max(1, Math.ceil(total / safePerPage)),
  };
}

export async function deleteRegistration(id: number): Promise<void> {
  if (!dbConfigured) {
    const index = demoRegistrations.findIndex((r) => r.id === id);
    if (index >= 0) demoRegistrations.splice(index, 1);
    return;
  }
  await execute(`DELETE FROM applications WHERE id = $1 AND type <> 'apply'`, [
    id,
  ]);
}

/* -------------------------------------------------------------------------- */
/* Referrals                                                                   */
/* -------------------------------------------------------------------------- */

export async function listReferrals(q = ""): Promise<Referral[]> {
  if (!dbConfigured) {
    const needle = q.trim().toLowerCase();
    return demoReferrals
      .filter((r) =>
        needle
          ? [
              r.yourName,
              r.friendName,
              r.yourEmail,
              r.friendEmail,
              r.position,
            ]
              .join(" ")
              .toLowerCase()
              .includes(needle)
          : true,
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const params: unknown[] = [];
  let where = "";
  if (q.trim()) {
    params.push(`%${q.trim()}%`);
    where = `WHERE your_name ILIKE $1 OR friend_name ILIKE $1 OR your_email ILIKE $1 OR friend_email ILIKE $1 OR position ILIKE $1`;
  }

  const data = await rows(
    `SELECT * FROM referrals ${where} ORDER BY created_at DESC`,
    params,
  );
  return data.map(mapReferral);
}

export async function deleteReferral(id: number): Promise<void> {
  if (!dbConfigured) {
    const index = demoReferrals.findIndex((r) => r.id === id);
    if (index >= 0) demoReferrals.splice(index, 1);
    return;
  }
  await execute(`DELETE FROM referrals WHERE id = $1`, [id]);
}

/* -------------------------------------------------------------------------- */
/* Testimonials                                                                */
/* -------------------------------------------------------------------------- */

export async function listTestimonials(): Promise<Testimonial[]> {
  if (!dbConfigured) {
    return demoTestimonials
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const data = await rows(`SELECT * FROM testimonials ORDER BY created_at DESC`);
  return data.map(mapTestimonial);
}

export async function saveTestimonial(input: {
  id?: number;
  name: string;
  role: string;
  quote: string;
}): Promise<void> {
  if (!dbConfigured) {
    if (input.id) {
      const item = demoTestimonials.find((t) => t.id === input.id);
      if (item) Object.assign(item, input);
      return;
    }
    demoTestimonials.unshift({
      id: Math.max(0, ...demoTestimonials.map((t) => t.id)) + 1,
      name: input.name,
      role: input.role,
      quote: input.quote,
      picture: null,
      createdAt: new Date().toISOString(),
    });
    return;
  }

  if (input.id) {
    await execute(
      `UPDATE testimonials SET name = $1, role = $2, quote = $3 WHERE id = $4`,
      [input.name, input.role, input.quote, input.id],
    );
  } else {
    await execute(
      `INSERT INTO testimonials (name, role, quote) VALUES ($1, $2, $3)`,
      [input.name, input.role, input.quote],
    );
  }
}

export async function deleteTestimonial(id: number): Promise<void> {
  if (!dbConfigured) {
    const index = demoTestimonials.findIndex((t) => t.id === id);
    if (index >= 0) demoTestimonials.splice(index, 1);
    return;
  }
  await execute(`DELETE FROM testimonials WHERE id = $1`, [id]);
}

/* -------------------------------------------------------------------------- */
/* Page content                                                               */
/* -------------------------------------------------------------------------- */

export async function listContent(
  type: ContentBlock["type"],
): Promise<ContentBlock[]> {
  if (!dbConfigured) {
    return demoContent
      .filter((c) => c.type === type)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const data = await rows(
    `SELECT * FROM content_blocks WHERE type = $1 ORDER BY created_at DESC`,
    [type],
  );
  return data.map(mapContent);
}

export async function saveContent(input: {
  id?: number;
  title: string;
  body: string;
  type: ContentBlock["type"];
}): Promise<void> {
  if (!dbConfigured) {
    if (input.id) {
      const item = demoContent.find((c) => c.id === input.id);
      if (item) Object.assign(item, input);
      return;
    }
    demoContent.unshift({
      id: Math.max(0, ...demoContent.map((c) => c.id)) + 1,
      title: input.title,
      body: input.body,
      type: input.type,
      createdAt: new Date().toISOString(),
    });
    return;
  }

  if (input.id) {
    await execute(
      `UPDATE content_blocks SET title = $1, body = $2 WHERE id = $3`,
      [input.title, input.body, input.id],
    );
  } else {
    await execute(
      `INSERT INTO content_blocks (title, body, type) VALUES ($1, $2, $3)`,
      [input.title, input.body, input.type],
    );
  }
}

export async function deleteContent(id: number): Promise<void> {
  if (!dbConfigured) {
    const index = demoContent.findIndex((c) => c.id === id);
    if (index >= 0) demoContent.splice(index, 1);
    return;
  }
  await execute(`DELETE FROM content_blocks WHERE id = $1`, [id]);
}

/* -------------------------------------------------------------------------- */
/* Users                                                                      */
/* -------------------------------------------------------------------------- */

export async function listUsers(): Promise<User[]> {
  if (!dbConfigured) return demoUsers;
  const data = await rows(
    `SELECT id, name, email, username, role, status, phone FROM users ORDER BY id`,
  );
  return data.map(mapUser);
}

export async function findUserForLogin(identifier: string): Promise<
  | (User & { passwordHash: string })
  | null
> {
  if (!dbConfigured) return null;

  const row = await one(
    `SELECT id, name, email, username, role, status, phone, password_hash
       FROM users
      WHERE lower(email) = lower($1) OR lower(username) = lower($1)
      LIMIT 1`,
    [identifier],
  );

  if (!row) return null;

  return {
    ...mapUser(row),
    passwordHash: String(row.password_hash ?? ""),
  };
}

export async function getUserById(id: number): Promise<User | null> {
  if (!dbConfigured) return demoUsers.find((u) => u.id === id) ?? null;
  const row = await one(
    `SELECT id, name, email, username, role, status, phone FROM users WHERE id = $1`,
    [id],
  );
  return row ? mapUser(row) : null;
}

export async function createUser(input: {
  name: string;
  email: string;
  username: string;
  role: User["role"];
  passwordHash: string;
}): Promise<void> {
  if (!dbConfigured) return;
  await execute(
    `INSERT INTO users (name, email, username, role, password_hash)
     VALUES ($1, $2, $3, $4, $5)`,
    [input.name, input.email, input.username, input.role, input.passwordHash],
  );
}

export async function updateUserPassword(
  id: number,
  passwordHash: string,
): Promise<void> {
  if (!dbConfigured) return;
  await execute(`UPDATE users SET password_hash = $1 WHERE id = $2`, [
    passwordHash,
    id,
  ]);
}

export async function updateUserProfile(
  id: number,
  input: { name: string; email: string; phone: string },
): Promise<void> {
  if (!dbConfigured) return;
  await execute(
    `UPDATE users SET name = $1, email = $2, phone = $3, updated_at = now() WHERE id = $4`,
    [input.name, input.email, input.phone, id],
  );
}

export async function updateUserRole(id: number, role: User["role"]): Promise<void> {
  if (!dbConfigured) return;
  await execute(`UPDATE users SET role = $1, updated_at = now() WHERE id = $2`, [role, id]);
}

export async function setUserStatus(id: number, status: "active" | "disabled"): Promise<void> {
  if (!dbConfigured) return;
  await execute(`UPDATE users SET status = $1, updated_at = now() WHERE id = $2`, [
    status,
    id,
  ]);
}

export async function deleteUser(id: number): Promise<void> {
  if (!dbConfigured) return;
  await execute(`DELETE FROM users WHERE id = $1`, [id]);
}

/* -------------------------------------------------------------------------- */
/* Dashboard                                                                   */
/* -------------------------------------------------------------------------- */

const weekLabel = (weeksAgo: number): string => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - d.getUTCDay() - weeksAgo * 7);
  return `${d.getUTCDate()} ${d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" })}`;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  if (!dbConfigured) {
    const apps = demoApplications;
    const weeklyValues = [12, 17, 14, 21, 18, 24, 22, 28];
    const others = demoRegistrations.filter((r) => r.type !== "apply");
    return {
      totalApplications: apps.length,
      newApplications: apps.filter((a) => a.status === "new").length,
      acceptedApplications: apps.filter((a) => a.status === "accepted").length,
      rejectedApplications: apps.filter((a) => a.status === "rejected").length,
      openJobs: demoJobs.filter((j) => j.status === "open").length,
      candidates: others.filter((r) => r.type === "register").length,
      organisations: others.filter((r) => r.type === "client").length,
      enquiries: others.filter((r) => r.type === "enquiry").length,
      referrals: demoReferrals.length,
      weekly: weeklyValues.map((value, i) => ({
        label: weekLabel(weeklyValues.length - 1 - i),
        value,
      })),
      topPositions: ["GP", "Practice Nurse", "ANP", "Consultant", "HCA"].map(
        (label, i) => ({ label, value: 9 - i * 1.4 }),
      ),
    };
  }

  const counts = await one<Record<string, string>>(
    `SELECT
        (SELECT COUNT(*) FROM applications WHERE type = 'apply') AS total,
        (SELECT COUNT(*) FROM applications WHERE type = 'apply' AND status = 'new') AS new,
        (SELECT COUNT(*) FROM applications WHERE type = 'apply' AND status = 'accepted') AS accepted,
        (SELECT COUNT(*) FROM applications WHERE type = 'apply' AND status = 'rejected') AS rejected,
        (SELECT COUNT(*) FROM jobs WHERE status = 'open') AS jobs,
        (SELECT COUNT(*) FROM applications WHERE type = 'register') AS candidates,
        (SELECT COUNT(*) FROM applications WHERE type = 'client') AS organisations,
        (SELECT COUNT(*) FROM applications WHERE type = 'enquiry') AS enquiries,
        (SELECT COUNT(*) FROM referrals) AS referrals`,
  );

  const weekly = await rows<{ label: string; value: string }>(
    `SELECT to_char(week_start, 'DD Mon') AS label, COUNT(a.id)::text AS value
       FROM generate_series(
              date_trunc('week', now()) - interval '7 weeks',
              date_trunc('week', now()),
              interval '1 week'
            ) AS week_start
       LEFT JOIN applications a
         ON a.submitted_at >= week_start
        AND a.submitted_at < week_start + interval '1 week'
        AND a.type = 'apply'
      GROUP BY week_start
      ORDER BY week_start`,
  );

  const topPositions = await rows<{ label: string; value: string }>(
    `SELECT position AS label, COUNT(*)::text AS value
       FROM applications
      WHERE type = 'apply' AND position <> ''
      GROUP BY position
      ORDER BY COUNT(*) DESC
      LIMIT 5`,
  );

  return {
    totalApplications: Number(counts?.total ?? 0),
    newApplications: Number(counts?.new ?? 0),
    acceptedApplications: Number(counts?.accepted ?? 0),
    rejectedApplications: Number(counts?.rejected ?? 0),
    openJobs: Number(counts?.jobs ?? 0),
    candidates: Number(counts?.candidates ?? 0),
    organisations: Number(counts?.organisations ?? 0),
    enquiries: Number(counts?.enquiries ?? 0),
    referrals: Number(counts?.referrals ?? 0),
    weekly: weekly.map((w) => ({ label: w.label, value: Number(w.value) })),
    topPositions: topPositions.map((p) => ({
      label: p.label,
      value: Number(p.value),
    })),
  };
}
