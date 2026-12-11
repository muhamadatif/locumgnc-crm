import { listTaxonomy } from "@/lib/repo";
import { TaxonomyPage } from "@/components/taxonomy-page";

export const metadata = { title: "Job categories" };

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; added?: string; saved?: string; deleted?: string; error?: string }>;
}) {
  const params = await searchParams;
  const items = await listTaxonomy("category");

  return (
    <TaxonomyPage
      type="category"
      title="Job categories"
      eyebrow="Catalogue"
      description="Group vacancies by service line so candidates can filter the website by the work they want."
      noun="Category"
      items={items}
      basePath="/categories"
      editId={Number(params.edit) || undefined}
      notice={params}
    />
  );
}
