import path from "node:path";

export function cvRoot(): string {
  return process.env.CV_UPLOAD_DIR?.trim() || path.join(process.cwd(), "uploads", "cv");
}

/**
 * Resolve a stored CV key without allowing traversal outside CV_UPLOAD_DIR.
 * New keys look like 2026/12/6f2c...pdf; legacy URLs stay untouched.
 */
export function resolveCvKey(key: string[]): string | null {
  if (key.length === 0) return null;

  for (const part of key) {
    if (!part || part === "." || part === ".." || part.includes("\\")) return null;
    if (!/^[A-Za-z0-9._-]+$/.test(part)) return null;
  }

  const root = path.resolve(/*turbopackIgnore: true*/ cvRoot());
  const target = path.resolve(root, ...key);
  const prefix = `${root}${path.sep}`;

  if (!target.startsWith(prefix)) return null;
  return target;
}

/**
 * Turn a stored CV value into a link the CRM can open.
 * New uploads are relative keys served by /cv/[...key]; legacy values are
 * already absolute URLs or site paths and are left alone.
 */
export function applicationCvHref(value: string): string {
  if (!value) return "";
  if (value.startsWith("http://") || value.startsWith("https://") || value.startsWith("/")) {
    return value;
  }
  return `/cv/${value.split("/").map(encodeURIComponent).join("/")}`;
}

export function cvContentType(file: string): string {
  switch (path.extname(file).toLowerCase()) {
    case ".pdf":
      return "application/pdf";
    case ".doc":
      return "application/msword";
    case ".docx":
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    default:
      return "application/octet-stream";
  }
}
