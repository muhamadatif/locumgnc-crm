import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { initials } from "@/lib/format";

const statusLabels: Record<string, string> = {
  new: "New",
  accepted: "Accepted",
  rejected: "Rejected",
  open: "Open",
  closed: "Closed",
  draft: "Draft",
  active: "Active",
  disabled: "Disabled",
  admin: "Administrator",
  consultant: "Consultant",
  viewer: "Viewer",
};

export function StatusBadge({ value }: { value: string }) {
  const key = value?.toLowerCase() || "new";
  return (
    <span className={`status status-${key}`}>
      {statusLabels[key] ?? value}
    </span>
  );
}

export function Avatar({
  name,
  tone = "",
  size = "",
}: {
  name: string;
  tone?: "" | "red" | "green" | "amber";
  size?: "" | "lg";
}) {
  return (
    <span className={`avatar ${tone} ${size}`.trim()} aria-hidden="true">
      {initials(name) || "?"}
    </span>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  children,
}: {
  icon?: LucideIcon;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="empty">
      {Icon ? (
        <span className="empty-icon" aria-hidden="true">
          <Icon size={20} />
        </span>
      ) : null}
      <h3>{title}</h3>
      {children ? <div className="muted small">{children}</div> : null}
    </div>
  );
}

export function Pagination({
  page,
  pages,
  total,
  perPage,
  basePath,
  params = {},
}: {
  page: number;
  pages: number;
  total: number;
  perPage: number;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  if (total === 0) return null;

  const href = (nextPage: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) query.set(key, value);
    }
    if (nextPage > 1) query.set("page", String(nextPage));
    const suffix = query.toString();
    return suffix ? `${basePath}?${suffix}` : basePath;
  };

  const from = (page - 1) * perPage + 1;
  const to = Math.min(total, page * perPage);

  const window: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, page + 2);
  for (let i = start; i <= end; i += 1) window.push(i);

  return (
    <div className="pagination">
      <span className="page-info">
        Showing <strong>{from}–{to}</strong> of <strong>{total}</strong>
      </span>
      <span className="spacer" />
      <Link
        href={href(Math.max(1, page - 1))}
        className={`page-btn ${page <= 1 ? "disabled" : ""}`}
        aria-label="Previous page"
        aria-disabled={page <= 1}
      >
        Previous
      </Link>
      {start > 1 ? (
        <>
          <Link href={href(1)} className="page-btn">
            1
          </Link>
          {start > 2 ? <span className="page-info">…</span> : null}
        </>
      ) : null}
      {window.map((number) => (
        <Link
          key={number}
          href={href(number)}
          className={`page-btn ${number === page ? "active" : ""}`}
          aria-current={number === page ? "page" : undefined}
        >
          {number}
        </Link>
      ))}
      {end < pages ? (
        <>
          {end < pages - 1 ? <span className="page-info">…</span> : null}
          <Link href={href(pages)} className="page-btn">
            {pages}
          </Link>
        </>
      ) : null}
      <Link
        href={href(Math.min(pages, page + 1))}
        className={`page-btn ${page >= pages ? "disabled" : ""}`}
        aria-label="Next page"
        aria-disabled={page >= pages}
      >
        Next
      </Link>
    </div>
  );
}
