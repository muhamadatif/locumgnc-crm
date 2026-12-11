import { readFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { cvContentType, resolveCvKey } from "@/lib/cv-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string[] }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { key } = await params;
  const target = resolveCvKey(key);

  if (!target) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  let file: Buffer;
  try {
    file = await readFile(target);
  } catch {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const name = key[key.length - 1];
  return new NextResponse(new Uint8Array(file), {
    headers: {
      "Content-Type": cvContentType(name),
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
