import { listTaxonomy } from "@/lib/repo";
import { TaxonomyPage } from "@/components/taxonomy-page";

export const metadata = { title: "Locations" };

export default async function LocationsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; added?: string; saved?: string; deleted?: string; error?: string }>;
}) {
  const params = await searchParams;
  const items = await listTaxonomy("location");

  return (
    <TaxonomyPage
      type="location"
      title="Locations"
      eyebrow="Catalogue"
      description="The towns, cities and regions used on vacancy adverts and website filters."
      noun="Location"
      items={items}
      basePath="/locations"
      editId={Number(params.edit) || undefined}
      notice={params}
    />
  );
}
