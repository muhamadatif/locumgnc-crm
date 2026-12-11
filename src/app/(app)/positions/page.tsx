import { listTaxonomy } from "@/lib/repo";
import { TaxonomyPage } from "@/components/taxonomy-page";

export const metadata = { title: "Position types" };

export default async function PositionsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; added?: string; saved?: string; deleted?: string; error?: string }>;
}) {
  const params = await searchParams;
  const items = await listTaxonomy("position");

  return (
    <TaxonomyPage
      type="position"
      title="Position types"
      eyebrow="Catalogue"
      description="Job titles such as GP, Practice Nurse and Consultant — used for vacancy filters and reporting."
      noun="Position"
      items={items}
      basePath="/positions"
      editId={Number(params.edit) || undefined}
      notice={params}
    />
  );
}
