import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getJob, listTaxonomy } from "@/lib/repo";
import { JobForm } from "@/components/job-form";

export const metadata = { title: "Edit vacancy" };

export default async function EditJobPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const jobId = Number(id);
  if (!Number.isFinite(jobId)) notFound();

  const job = await getJob(jobId);
  if (!job) notFound();

  const [categories, locations, positions] = await Promise.all([
    listTaxonomy("category"),
    listTaxonomy("location"),
    listTaxonomy("position"),
  ]);

  return (
    <>
      <Link href={`/jobs/${job.id}`} className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }}>
        <ArrowLeft size={14} /> Back to vacancy
      </Link>

      <div className="page-head">
        <div>
          <span className="eyebrow">Editing LG-JOB-{job.id}</span>
          <h1 className="page-title">{job.title}</h1>
          <p className="page-sub">Update the role, change its status or refine the description.</p>
        </div>
      </div>

      {error === "title" ? (
        <div className="banner warn" role="alert">
          A job title is required.
        </div>
      ) : null}

      <JobForm
        job={job}
        categories={categories}
        locations={locations}
        positions={positions}
      />
    </>
  );
}
