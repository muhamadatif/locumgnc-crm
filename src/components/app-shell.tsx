"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  Bell,
  BriefcaseBusiness,
  Building2,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Plus,
  Quote,
  Search,
  Settings,
  Stethoscope,
  Tags,
  UserPlus,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { logout } from "@/app/login/actions";
import type { User } from "@/lib/types";

interface NavItem {
  href: string;
  label: string;
  icon: typeof Inbox;
  count?: number;
}

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/applications", label: "Job applications", icon: Inbox },
      { href: "/jobs", label: "Vacancies", icon: BriefcaseBusiness },
      { href: "/candidates", label: "Candidates", icon: UserRound },
      { href: "/organisations", label: "Organisation requests", icon: Building2 },
      { href: "/enquiries", label: "Enquiries", icon: MessageSquare },
      { href: "/referrals", label: "Referrals", icon: UserPlus },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { href: "/categories", label: "Job categories", icon: Tags },
      { href: "/locations", label: "Locations", icon: MapPin },
      { href: "/positions", label: "Position types", icon: Stethoscope },
    ],
  },
  {
    label: "Website",
    items: [
      { href: "/testimonials", label: "Testimonials", icon: Quote },
      { href: "/content", label: "Page content", icon: FileText },
    ],
  },
  {
    label: "Administration",
    items: [
      { href: "/users", label: "Team", icon: Users },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
}

function titleFor(pathname: string): { section: string; title: string } {
  if (pathname === "/") return { section: "Workspace", title: "Dashboard" };
  if (pathname.startsWith("/applications"))
    return { section: "Recruitment", title: "Job applications" };
  if (pathname.startsWith("/jobs")) return { section: "Recruitment", title: "Vacancies" };
  if (pathname.startsWith("/candidates"))
    return { section: "Recruitment", title: "Candidates" };
  if (pathname.startsWith("/organisations"))
    return { section: "Recruitment", title: "Organisation requests" };
  if (pathname.startsWith("/enquiries"))
    return { section: "Recruitment", title: "Enquiries" };
  if (pathname.startsWith("/clients"))
    return { section: "Recruitment", title: "Candidates" };
  if (pathname.startsWith("/referrals")) return { section: "Recruitment", title: "Referrals" };
  if (pathname.startsWith("/categories"))
    return { section: "Catalogue", title: "Job categories" };
  if (pathname.startsWith("/locations")) return { section: "Catalogue", title: "Locations" };
  if (pathname.startsWith("/positions"))
    return { section: "Catalogue", title: "Position types" };
  if (pathname.startsWith("/testimonials"))
    return { section: "Website", title: "Testimonials" };
  if (pathname.startsWith("/content")) return { section: "Website", title: "Page content" };
  if (pathname.startsWith("/users")) return { section: "Administration", title: "Team" };
  if (pathname.startsWith("/settings"))
    return { section: "Administration", title: "Settings" };
  return { section: "Workspace", title: "Locum GNC" };
}

export function AppShell({
  user,
  newApplications,
  children,
}: {
  user: User;
  newApplications: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const { section, title } = titleFor(pathname);

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? "open" : ""}`} id="sidebar">
        <Link href="/" className="sidebar-brand">
          <span className="brand-mark" aria-hidden="true">
            <Activity size={19} strokeWidth={2.2} />
          </span>
          <span className="brand-copy">
            <strong>LOCUM GNC</strong>
            <span>Recruitment CRM</span>
          </span>
        </Link>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {groups.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                const count =
                  item.href === "/applications" ? newApplications : undefined;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-link ${active ? "active" : ""}`}
                    aria-current={active ? "page" : undefined}
                  >
                    <item.icon aria-hidden="true" />
                    <span>{item.label}</span>
                    {count ? <span className="nav-count">{count > 99 ? "99+" : count}</span> : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <Link href="/settings" className="sidebar-user">
            <span className="avatar">{initials(user.name) || "LG"}</span>
            <span className="sidebar-user-meta">
              <strong>{user.name || user.username}</strong>
              <span>{user.role}</span>
            </span>
          </Link>
          <form action={logout}>
            <button type="submit" className="nav-link" style={{ width: "100%", background: "none", border: 0, cursor: "pointer" }}>
              <LogOut aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </aside>

      {open ? (
        <button
          type="button"
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <div className="main">
        <header className="topbar">
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="sidebar"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={17} /> : <Menu size={17} />}
          </button>

          <div className="topbar-title">
            <span>{section}</span>
            <strong>{title}</strong>
          </div>

          <div className="topbar-spacer" />

          <form action="/applications" method="get" className="topbar-search" role="search">
            <Search size={14} aria-hidden="true" />
            <input
              type="search"
              name="q"
              placeholder="Search candidates, roles, emails…"
              aria-label="Search applications"
            />
          </form>

          <Link href="/applications?status=new" className="icon-btn" aria-label="New applications">
            <Bell size={16} />
            {newApplications ? <span className="dot" /> : null}
          </Link>

          <Link href="/jobs/new" className="btn btn-primary btn-sm">
            <Plus size={14} />
            New vacancy
          </Link>
        </header>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}
