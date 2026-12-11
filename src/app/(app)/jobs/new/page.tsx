import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { listTaxonomy } from "@/lib/repo";
import { JobForm } from "@/components/job-form";

export const metadata = { title: "New vacancy" };

export default async function NewJobPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const [categories, locations, positions] = await Promise.all([
    listTaxonomy("category"),
    listTaxonomy("location"),
    listTaxonomy("position"),
  ]);

  return (
    <>
      <Link href="/jobs" className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }}>
        <ArrowLeft size={14} /> All vacancies
      </Link>

      <div className="page-head">
        <div>
          <span className="eyebrow">New vacancy</span>
          <h1 className="page-title">Create a vacancy</h1>
          <p className="page-sub">
            Publish a role to the website. You can save it as a draft first and publish later.
          </p>
        </div>
      </div>

      {error === "title" ? (
        <div className="banner warn" role="alert">
          A job title is required.
        </div>
      ) : null}

      <JobForm categories={categories} locations={locations} positions={positions} />
    </>
  );
}
