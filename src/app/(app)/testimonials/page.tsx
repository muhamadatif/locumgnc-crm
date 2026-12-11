import Link from "next/link";
import { Pencil, Plus, Quote, Save, Trash2, X } from "lucide-react";
import { listTestimonials } from "@/lib/repo";
import { formatDate } from "@/lib/format";
import { Avatar, EmptyState } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteTestimonialAction, saveTestimonialAction } from "./actions";

export const metadata = { title: "Testimonials" };

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; saved?: string; deleted?: string; error?: string }>;
}) {
  const params = await searchParams;
  const testimonials = await listTestimonials();
  const editing = params.edit
    ? testimonials.find((item) => item.id === Number(params.edit))
    : undefined;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Website</span>
          <h1 className="page-title">Testimonials</h1>
          <p className="page-sub">
            Quotes from clinicians and organisations. These appear on the public website.
          </p>
        </div>
        <div className="page-actions">
          <span className="pill"><strong>{testimonials.length}</strong> published</span>
        </div>
      </div>

      {params.saved ? <div className="banner">Testimonial saved.</div> : null}
      {params.deleted ? <div className="banner">Testimonial deleted.</div> : null}
      {params.error === "required" ? (
        <div className="banner warn">A name and a quote are both required.</div>
      ) : null}

      <div className="grid-main">
        <section className="stack">
          {testimonials.length === 0 ? (
            <div className="card">
              <EmptyState icon={Quote} title="No testimonials yet">
                Add your first quote using the form.
              </EmptyState>
            </div>
          ) : (
            testimonials.map((testimonial) => (
              <article className="card" key={testimonial.id}>
                <div className="card-body">
                  <div className="row between" style={{ alignItems: "flex-start" }}>
                    <div className="row" style={{ alignItems: "flex-start" }}>
                      <Avatar name={testimonial.name} size="lg" />
                      <div>
                        <strong style={{ display: "block", color: "var(--navy-900)" }}>
                          {testimonial.name}
                        </strong>
                        <span className="muted small">{testimonial.role || "No role given"}</span>
                      </div>
                    </div>
                    <div className="btn-group">
                      <Link
                        href={`/testimonials?edit=${testimonial.id}`}
                        className="btn btn-secondary btn-sm btn-icon"
                        aria-label="Edit testimonial"
                      >
                        <Pencil size={13} />
                      </Link>
                      <form action={deleteTestimonialAction}>
                        <input type="hidden" name="id" value={testimonial.id} />
                        <ConfirmButton
                          className="btn btn-danger btn-sm btn-icon"
                          message={`Delete the testimonial from ${testimonial.name}?`}
                        >
                          <Trash2 size={13} />
                        </ConfirmButton>
                      </form>
                    </div>
                  </div>
                  <blockquote
                    style={{
                      margin: "16px 0 0",
                      paddingLeft: 16,
                      borderLeft: "3px solid var(--red)",
                      color: "var(--ink-2)",
                      fontFamily: "var(--serif)",
                      fontSize: 16,
                      lineHeight: 1.55,
                    }}
                  >
                    “{testimonial.quote}”
                  </blockquote>
                  <p className="muted small" style={{ marginTop: 12 }}>
                    Added {formatDate(testimonial.createdAt)}
                  </p>
                </div>
              </article>
            ))
          )}
        </section>

        <aside className="stack">
          <section className="card">
            <div className="card-head">
              <div>
                <h2>{editing ? "Edit testimonial" : "Add a testimonial"}</h2>
                <p>Keep quotes short and specific.</p>
              </div>
              {editing ? (
                <Link href="/testimonials" className="btn btn-ghost btn-sm btn-icon" aria-label="Cancel edit">
                  <X size={14} />
                </Link>
              ) : null}
            </div>
            <div className="card-body">
              <form action={saveTestimonialAction} className="stack">
                {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
                <div className="field">
                  <label htmlFor="name">Name</label>
                  <input
                    id="name"
                    name="name"
                    className="input"
                    defaultValue={editing?.name ?? ""}
                    placeholder="e.g. Dr Hannah Clarke"
                    maxLength={200}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="role">Role or organisation</label>
                  <input
                    id="role"
                    name="role"
                    className="input"
                    defaultValue={editing?.role ?? ""}
                    placeholder="e.g. Salaried GP, Manchester"
                    maxLength={200}
                  />
                </div>
                <div className="field">
                  <label htmlFor="quote">Quote</label>
                  <textarea
                    id="quote"
                    name="quote"
                    className="textarea"
                    rows={5}
                    defaultValue={editing?.quote ?? ""}
                    maxLength={5000}
                    required
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editing ? <Save size={14} /> : <Plus size={14} />}
                    {editing ? "Save changes" : "Add testimonial"}
                  </button>
                  {editing ? (
                    <Link href="/testimonials" className="btn btn-secondary">
                      Cancel
                    </Link>
                  ) : null}
                </div>
              </form>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
