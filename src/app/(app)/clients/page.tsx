import { redirect } from "next/navigation";

// The old CRM mixed candidates and organisation requests into one list.
// The new CRM separates them, but this route stays as a safe redirect.
export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") query.set(key, value);
  }
  const suffix = query.toString();
  redirect(suffix ? `/candidates?${suffix}` : "/candidates");
}
