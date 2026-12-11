import { RegistrationsTable } from "@/components/registrations-table";

export const metadata = { title: "Candidates" };

export default function CandidatesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; deleted?: string }>;
}) {
  return <RegistrationsTable kind="register" searchParams={searchParams} />;
}
