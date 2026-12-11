import Link from "next/link";
import { FileText, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { listContent } from "@/lib/repo";
import { formatDate } from "@/lib/format";
import type { ContentBlock } from "@/lib/types";
import { EmptyState } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { RichText } from "@/components/rich-text";
import { deleteContentAction, saveContentAction } from "./actions";

export const metadata = { title: "Page content" };

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    edit?: string;
    saved?: string;
    deleted?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const type: ContentBlock["type"] = params.type === "clients" ? "clients" : "candidate";
  const blocks = await listContent(type);
  const editing = params.edit ? blocks.find((block) => block.id === Number(params.edit)) : undefined;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Website</span>
          <h1 className="page-title">Page content</h1>
          <p className="page-sub">
            Reusable sections for the professionals and organisations pages. Edit the copy without
            touching code.
          </p>
        </div>
      </div>

      {params.saved ? <div className="banner">Content saved.</div> : null}
      {params.deleted ? <div className="banner">Content deleted.</div> : null}
      {params.error === "required" ? (
        <div className="banner warn">A title is required.</div>
      ) : null}

      <div className="tabs" style={{ marginBottom: 18, display: "inline-flex" }} role="tablist">
        <Link
          href="/content?type=candidate"
          className={`tab ${type === "candidate" ? "active" : ""}`}
          role="tab"
          aria-selected={type === "candidate"}
        >
          For professionals
        </Link>
        <Link
          href="/content?type=clients"
          className={`tab ${type === "clients" ? "active" : ""}`}
          role="tab"
          aria-selected={type === "clients"}
        >
          For organisations
        </Link>
      </div>

      <div className="grid-main">
        <section className="stack">
          {blocks.length === 0 ? (
            <div className="card">
              <EmptyState icon={FileText} title="No content blocks yet">
                Add your first block using the form.
              </EmptyState>
            </div>
          ) : (
            blocks.map((block) => (
              <article className="card" key={block.id}>
                <div className="card-head">
                  <div>
                    <h2>{block.title}</h2>
                    <p>Updated {formatDate(block.createdAt)}</p>
                  </div>
                  <div className="btn-group">
                    <Link
                      href={`/content?type=${type}&edit=${block.id}`}
                      className="btn btn-secondary btn-sm btn-icon"
                      aria-label="Edit content"
                    >
                      <Pencil size={13} />
                    </Link>
                    <form action={deleteContentAction}>
                      <input type="hidden" name="id" value={block.id} />
                      <input type="hidden" name="type" value={type} />
                      <ConfirmButton
                        className="btn btn-danger btn-sm btn-icon"
                        message={`Delete "${block.title}"?`}
                      >
                        <Trash2 size={13} />
                      </ConfirmButton>
                    </form>
                  </div>
                </div>
                <div className="card-body">
                  <div
                    className="prose"
                    dangerouslySetInnerHTML={{ __html: block.body || "<p class='muted'>No body copy.</p>" }}
                  />
                </div>
              </article>
            ))
          )}
        </section>

        <aside className="stack">
          <section className="card">
            <div className="card-head">
              <div>
                <h2>{editing ? "Edit block" : "Add content"}</h2>
                <p>{type === "candidate" ? "Professionals page" : "Organisations page"}</p>
              </div>
              {editing ? (
                <Link
                  href={`/content?type=${type}`}
                  className="btn btn-ghost btn-sm btn-icon"
                  aria-label="Cancel edit"
                >
                  <X size={14} />
                </Link>
              ) : null}
            </div>
            <div className="card-body">
              <form action={saveContentAction} className="stack">
                <input type="hidden" name="type" value={type} />
                {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
                <div className="field">
                  <label htmlFor="title">Title</label>
                  <input
                    id="title"
                    name="title"
                    className="input"
                    defaultValue={editing?.title ?? ""}
                    placeholder="e.g. Why work with Locum GNC?"
                    maxLength={300}
                    required
                  />
                </div>
                <div className="field">
                  <span className="field-label">Body</span>
                  <RichText
                    name="body"
                    defaultValue={editing?.body ?? ""}
                    placeholder="Write the section copy…"
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editing ? <Save size={14} /> : <Plus size={14} />}
                    {editing ? "Save changes" : "Add content"}
                  </button>
                  {editing ? (
                    <Link href={`/content?type=${type}`} className="btn btn-secondary">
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
