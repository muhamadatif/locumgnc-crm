-- ===========================================================================
-- Locum GNC CRM — Postgres / Neon schema
--
-- The tables below hold the same information as the legacy MySQL CRM:
--   award_area      -> taxonomy            (category | location | position)
--   data            -> jobs
--   register        -> applications        (type = 'apply' | 'register' | 'client')
--   accepted_applications / rejected_applications -> applications.status
--   refer           -> referrals
--   testno          -> testimonials
--   admin           -> users
--
-- Legacy ids are kept in legacy_id so scripts/import-mysql.mjs is idempotent.
-- Run with: npm run db:schema
-- ===========================================================================

create table if not exists users (
  id            bigserial primary key,
  legacy_id     integer,
  name          text not null default '',
  email         text not null,
  username      text not null,
  password_hash text not null default '',
  role          text not null default 'admin'
                check (role in ('admin', 'consultant', 'viewer')),
  status        text not null default 'active'
                check (status in ('active', 'disabled')),
  phone         text not null default '',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index if not exists users_email_uidx on users (lower(email));
create unique index if not exists users_username_uidx on users (lower(username));
create unique index if not exists users_legacy_uidx on users (legacy_id) where legacy_id is not null;

create table if not exists taxonomy (
  id         bigserial primary key,
  legacy_id  integer,
  label      text not null,
  type       text not null check (type in ('category', 'location', 'position')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists taxonomy_type_label_uidx on taxonomy (type, lower(label));
create unique index if not exists taxonomy_legacy_uidx on taxonomy (legacy_id) where legacy_id is not null;

create table if not exists jobs (
  id          bigserial primary key,
  legacy_id   integer,
  title       text not null,
  description text not null default '',
  picture     text,
  category_id bigint references taxonomy(id) on delete set null,
  location_id bigint references taxonomy(id) on delete set null,
  position_id bigint references taxonomy(id) on delete set null,
  job_date    date,
  status      text not null default 'open' check (status in ('open', 'closed', 'draft')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index if not exists jobs_legacy_uidx on jobs (legacy_id) where legacy_id is not null;
create index if not exists jobs_status_idx on jobs (status, created_at desc);
create index if not exists jobs_category_idx on jobs (category_id);
create index if not exists jobs_location_idx on jobs (location_id);

create table if not exists applications (
  id              bigserial primary key,
  legacy_id       integer,
  legacy_source   text,
  original_id     integer,
  name            text not null,
  email           text not null default '',
  phone           text not null default '',
  position        text not null default '',
  cv_url          text not null default '',
  message         text not null default '',
  type            text not null default 'apply'
                  check (type in ('apply', 'register', 'client', 'enquiry')),
  status          text not null default 'new'
                  check (status in ('new', 'accepted', 'rejected')),
  job_id          bigint references jobs(id) on delete set null,
  decision_reason text,
  submitted_at    timestamptz not null default now(),
  decided_at      timestamptz,
  decided_by      bigint references users(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create unique index if not exists applications_legacy_uidx
  on applications (legacy_source, legacy_id) where legacy_id is not null;
create index if not exists applications_status_idx on applications (type, status, submitted_at desc);
create index if not exists applications_email_idx on applications (lower(email));
create index if not exists applications_position_idx on applications (position);
create index if not exists applications_submitted_idx on applications (submitted_at desc);

create table if not exists referrals (
  id           bigserial primary key,
  legacy_id    integer,
  your_name    text not null default '',
  friend_name  text not null default '',
  your_email   text not null default '',
  friend_email text not null default '',
  your_phone   text not null default '',
  friend_phone text not null default '',
  position     text not null default '',
  cv_url       text not null default '',
  message      text not null default '',
  created_at   timestamptz not null default now()
);
create unique index if not exists referrals_legacy_uidx on referrals (legacy_id) where legacy_id is not null;
create index if not exists referrals_created_idx on referrals (created_at desc);

create table if not exists testimonials (
  id         bigserial primary key,
  legacy_id  integer,
  name       text not null default '',
  role       text not null default '',
  quote      text not null default '',
  picture    text,
  published  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists testimonials_legacy_uidx on testimonials (legacy_id) where legacy_id is not null;

create table if not exists content_blocks (
  id         bigserial primary key,
  legacy_id  integer,
  title      text not null default '',
  body       text not null default '',
  type       text not null check (type in ('candidate', 'clients')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists content_blocks_legacy_uidx on content_blocks (legacy_id) where legacy_id is not null;

create table if not exists audit_log (
  id         bigserial primary key,
  user_id    bigint references users(id) on delete set null,
  action     text not null,
  entity     text not null,
  entity_id  bigint,
  detail     jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_log_created_idx on audit_log (created_at desc);

create table if not exists import_runs (
  id          bigserial primary key,
  source      text not null default 'mysql',
  status      text not null default 'running',
  counts      jsonb not null default '{}'::jsonb,
  started_at  timestamptz not null default now(),
  finished_at timestamptz
);
