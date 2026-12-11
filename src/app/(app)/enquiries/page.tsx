import { RegistrationsTable } from "@/components/registrations-table";

export const metadata = { title: "Enquiries" };

export default function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; deleted?: string }>;
}) {
  return <RegistrationsTable kind="enquiry" searchParams={searchParams} />;
}
