import Link from "next/link";
import { Plus, Save, Tags, Pencil, Trash2, X } from "lucide-react";
import type { TaxonomyItem, TaxonomyType } from "@/lib/types";
import { EmptyState } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { addTaxonomy, deleteTaxonomyAction, renameTaxonomy } from "@/app/(app)/taxonomy-actions";

const usageLabels: Record<TaxonomyType, string> = {
  category: "Vacancies",
  location: "Vacancies",
  position: "Applications",
};

export function TaxonomyPage({
  type,
  title,
  eyebrow,
  description,
  noun,
  items,
  basePath,
  editId,
  notice,
}: {
  type: TaxonomyType;
  title: string;
  eyebrow: string;
  description: string;
  noun: string;
  items: TaxonomyItem[];
  basePath: string;
  editId?: number;
  notice?: { added?: string; saved?: string; deleted?: string; error?: string };
}) {
  const editing = editId ? items.find((item) => item.id === editId) : undefined;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="page-title">{title}</h1>
          <p className="page-sub">{description}</p>
        </div>
        <div className="page-actions">
          <span className="pill">
            <strong>{items.length}</strong> {noun.toLowerCase()}s
          </span>
        </div>
      </div>

      {notice?.added ? <div className="banner">{noun} added.</div> : null}
      {notice?.saved ? <div className="banner">{noun} renamed.</div> : null}
      {notice?.deleted ? <div className="banner">{noun} deleted. Any vacancies using it are unchanged but no longer show it.</div> : null}
      {notice?.error === "duplicate" ? (
        <div className="banner warn">That {noun.toLowerCase()} already exists.</div>
      ) : null}

      <div className="grid-main">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>All {noun.toLowerCase()}s</h2>
              <p>Sorted alphabetically</p>
            </div>
          </div>
          <div className="card-body flush">
            {items.length === 0 ? (
              <EmptyState icon={Tags} title={`No ${noun.toLowerCase()}s yet`}>
                Add your first {noun.toLowerCase()} using the form.
              </EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{noun}</th>
                      <th>Used by</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.label}</strong>
                        </td>
                        <td className="muted">
                          {item.usage ?? 0} {usageLabels[type].toLowerCase()}
                        </td>
                        <td>
                          <div className="btn-group" style={{ justifyContent: "flex-end" }}>
                            <Link
                              href={`${basePath}?edit=${item.id}`}
                              className="btn btn-secondary btn-sm btn-icon"
                              aria-label={`Rename ${item.label}`}
                            >
                              <Pencil size={13} />
                            </Link>
                            <form action={deleteTaxonomyAction}>
                              <input type="hidden" name="id" value={item.id} />
                              <input type="hidden" name="type" value={type} />
                              <ConfirmButton
                                className="btn btn-danger btn-sm btn-icon"
                                message={`Delete "${item.label}"? ${
                                  item.usage
                                    ? `${item.usage} record(s) currently use it and will lose the value.`
                                    : "This cannot be undone."
                                }`}
                              >
                                <Trash2 size={13} />
                              </ConfirmButton>
                            </form>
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
          <section className="card">
            <div className="card-head">
              <div>
                <h2>{editing ? `Rename ${noun.toLowerCase()}` : `Add ${noun.toLowerCase()}`}</h2>
                <p>{editing ? "Updates every vacancy that uses it." : "Appears in the vacancy editor."}</p>
              </div>
              {editing ? (
                <Link href={basePath} className="btn btn-ghost btn-sm btn-icon" aria-label="Cancel edit">
                  <X size={14} />
                </Link>
              ) : null}
            </div>
            <div className="card-body">
              <form action={editing ? renameTaxonomy : addTaxonomy} className="stack">
                <input type="hidden" name="type" value={type} />
                {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
                <div className="field">
                  <label htmlFor="label">{noun} name</label>
                  <input
                    id="label"
                    name="label"
                    className="input"
                    defaultValue={editing?.label ?? ""}
                    placeholder={`e.g. ${
                      type === "category"
                        ? "Primary Care"
                        : type === "location"
                          ? "Manchester"
                          : "Practice Nurse"
                    }`}
                    maxLength={200}
                    required
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editing ? <Save size={14} /> : <Plus size={14} />}
                    {editing ? "Save name" : `Add ${noun.toLowerCase()}`}
                  </button>
                  {editing ? (
                    <Link href={basePath} className="btn btn-secondary">
                      Cancel
                    </Link>
                  ) : null}
                </div>
              </form>
            </div>
          </section>

          <section className="card">
            <div className="card-body">
              <p className="muted small">
                <strong>{noun}s</strong> are shared with the public website. Renaming one updates it
                everywhere; deleting one only removes it from this list.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
