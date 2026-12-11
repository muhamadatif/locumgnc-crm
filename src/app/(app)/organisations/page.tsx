import { RegistrationsTable } from "@/components/registrations-table";

export const metadata = { title: "Organisation requests" };

export default function OrganisationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; deleted?: string }>;
}) {
  return <RegistrationsTable kind="client" searchParams={searchParams} />;
}
