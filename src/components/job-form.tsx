import Link from "next/link";
import { Save } from "lucide-react";
import { saveJob } from "@/app/(app)/jobs/actions";
import { RichText } from "@/components/rich-text";
import type { Job, TaxonomyItem } from "@/lib/types";

export function JobForm({
  job,
  categories,
  locations,
  positions,
}: {
  job?: Job;
  categories: TaxonomyItem[];
  locations: TaxonomyItem[];
  positions: TaxonomyItem[];
}) {
  return (
    <form action={saveJob} className="stack">
      {job ? <input type="hidden" name="id" value={job.id} /> : null}

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Vacancy details</h2>
            <p>These fields appear on the public vacancies page.</p>
          </div>
        </div>
        <div className="card-body">
          <div className="form-grid">
            <div className="field span-2">
              <label htmlFor="title">Job title</label>
              <input
                id="title"
                name="title"
                className="input"
                defaultValue={job?.title ?? ""}
                placeholder="e.g. Salaried GP — 6 sessions"
                maxLength={300}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="categoryId">Job category</label>
              <select
                id="categoryId"
                name="categoryId"
                className="select"
                defaultValue={job?.categoryId ?? ""}
              >
                <option value="">Not set</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="locationId">Location</label>
              <select
                id="locationId"
                name="locationId"
                className="select"
                defaultValue={job?.locationId ?? ""}
              >
                <option value="">Not set</option>
                {locations.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="positionId">Position type</label>
              <select
                id="positionId"
                name="positionId"
                className="select"
                defaultValue={job?.positionId ?? ""}
              >
                <option value="">Not set</option>
                {positions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="jobDate">Post date</label>
              <input
                id="jobDate"
                name="jobDate"
                type="date"
                className="input"
                defaultValue={job?.jobDate ?? new Date().toISOString().slice(0, 10)}
              />
            </div>

            <div className="field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" className="select" defaultValue={job?.status ?? "open"}>
                <option value="open">Open — visible on the website</option>
                <option value="draft">Draft — hidden</option>
                <option value="closed">Closed — no longer accepting</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Description</h2>
            <p>Use the toolbar for headings, lists and links.</p>
          </div>
        </div>
        <div className="card-body">
          <RichText name="description" defaultValue={job?.description ?? ""} />
        </div>
      </section>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          <Save size={15} />
          {job ? "Save changes" : "Publish vacancy"}
        </button>
        <Link href={job ? `/jobs/${job.id}` : "/jobs"} className="btn btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}
