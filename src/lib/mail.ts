import nodemailer, { type Transporter } from "nodemailer";
import type { Application } from "./types";

const host = process.env.SMTP_HOST?.trim();
const user = process.env.SMTP_USER?.trim();
const password = process.env.SMTP_PASSWORD?.trim();
const port = Number(process.env.SMTP_PORT || 465);
const secure = (process.env.SMTP_SECURE ?? "true") !== "false";

export const mailConfigured = Boolean(host && user && password);

const from = process.env.MAIL_FROM?.trim() || "Locum GNC <no-reply@locumgnc.co.uk>";
const replyTo = process.env.MAIL_REPLY_TO?.trim() || "info@locumgnc.co.uk";
const applicationsTo =
  process.env.MAIL_APPLICATIONS_TO?.trim() || "applications@locumgnc.co.uk";
const appUrl = (process.env.APP_URL?.trim() || "http://localhost:3000").replace(/\/$/, "");

/**
 * Candidate emails stay off on staging by default so a test application can
 * never contact a real person. They turn on automatically once the CRM runs on
 * its production URL, or explicitly with MAIL_TO_CANDIDATES=true.
 */
const candidateEmailsEnabled =
  process.env.MAIL_TO_CANDIDATES === "true" ||
  appUrl === "https://admin.locumgnc.co.uk";

function cvLink(application: Application): string {
  if (!application.cvUrl) return "";
  const href =
    application.cvUrl.startsWith("http://") || application.cvUrl.startsWith("https://")
      ? application.cvUrl
      : `${appUrl}/cv/${application.cvUrl.split("/").map(encodeURIComponent).join("/")}`;
  return `<p style="margin:0 0 12px;"><strong>CV:</strong> <a href="${escapeHtml(href)}" style="color:#075b86;">Download CV</a></p>`;
}

let transporter: Transporter | null = null;

function mailer(): Transporter | null {
  if (!mailConfigured) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass: password },
      connectionTimeout: 15_000,
    });
  }
  return transporter;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrap(title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 16px;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;color:#102a43;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #e7e4dc;">
      <tr>
        <td style="background:#092641;padding:22px 28px;color:#fff;font-size:18px;letter-spacing:.04em;">
          <strong>LOCUM GNC</strong>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#092641;">${escapeHtml(title)}</h1>
          ${body}
        </td>
      </tr>
      <tr>
        <td style="padding:18px 28px;background:#faf9f5;border-top:1px solid #e7e4dc;font-size:12px;color:#576a7d;">
          Locum GNC · Healthcare recruitment · <a href="${appUrl}" style="color:#075b86;">${appUrl}</a>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function send(options: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<boolean> {
  const transport = mailer();
  if (!transport) {
    console.info(`[mail] SMTP not configured — skipped "${options.subject}" to ${options.to}`);
    return false;
  }
  try {
    await transport.sendMail({ from, replyTo: options.replyTo ?? replyTo, ...options });
    return true;
  } catch (error) {
    console.error(`[mail] Failed to send "${options.subject}"`, error);
    return false;
  }
}

export async function sendAcceptanceEmail(application: Application): Promise<boolean> {
  const cvLine = cvLink(application);

  const internal = await send({
    to: applicationsTo,
    subject: `Application accepted — ${application.name} (${application.position || "role"})`,
    html: wrap(
      "Application accepted",
      `<p style="margin:0 0 12px;">The following application was marked <strong>accepted</strong> in the CRM.</p>
       <table role="presentation" cellpadding="6" style="width:100%;border-collapse:collapse;font-size:14px;">
         <tr><td style="color:#576a7d;">Candidate</td><td><strong>${escapeHtml(application.name)}</strong></td></tr>
         <tr><td style="color:#576a7d;">Email</td><td>${escapeHtml(application.email)}</td></tr>
         <tr><td style="color:#576a7d;">Phone</td><td>${escapeHtml(application.phone)}</td></tr>
         <tr><td style="color:#576a7d;">Role</td><td>${escapeHtml(application.position)}</td></tr>
       </table>
       ${cvLine}
       <p style="margin:16px 0 0;"><a href="${appUrl}/applications" style="display:inline-block;background:#e93435;color:#fff;padding:11px 18px;text-decoration:none;font-weight:bold;">Open in CRM</a></p>`,
    ),
  });

  if (!candidateEmailsEnabled) {
    console.info(
      `[mail] Candidate emails are off for ${appUrl} — skipped acceptance email to ${application.email}`,
    );
    return internal;
  }

  const applicant = await send({
    to: application.email,
    subject: "Your Locum GNC application has been accepted",
    html: wrap(
      `Good news, ${application.name.split(" ")[0] || "there"}`,
      `<p style="margin:0 0 12px;">Your application for <strong>${escapeHtml(application.position || "the role")}</strong> has been accepted.</p>
       <p style="margin:0 0 12px;">A consultant will contact you shortly to discuss next steps, compliance checks and availability.</p>
       <p style="margin:0 0 12px;">If anything has changed, reply to this email or call the office.</p>
       <p style="margin:16px 0 0;color:#576a7d;font-size:13px;">Reference: LG-${application.id}</p>`,
    ),
  });

  return internal || applicant;
}

export async function sendRejectionEmail(application: Application): Promise<boolean> {
  const reasonLine = application.decisionReason
    ? `<p style="margin:0 0 12px;"><strong>Reason:</strong> ${escapeHtml(application.decisionReason)}</p>`
    : "";

  const internal = await send({
    to: applicationsTo,
    subject: `Application declined — ${application.name} (${application.position || "role"})`,
    html: wrap(
      "Application declined",
      `<p style="margin:0 0 12px;">The following application was marked <strong>rejected</strong> in the CRM.</p>
       <table role="presentation" cellpadding="6" style="width:100%;border-collapse:collapse;font-size:14px;">
         <tr><td style="color:#576a7d;">Candidate</td><td><strong>${escapeHtml(application.name)}</strong></td></tr>
         <tr><td style="color:#576a7d;">Email</td><td>${escapeHtml(application.email)}</td></tr>
         <tr><td style="color:#576a7d;">Role</td><td>${escapeHtml(application.position)}</td></tr>
       </table>
       ${reasonLine}`,
    ),
  });

  if (!candidateEmailsEnabled) {
    console.info(
      `[mail] Candidate emails are off for ${appUrl} — skipped rejection email to ${application.email}`,
    );
    return internal;
  }

  const applicant = await send({
    to: application.email,
    subject: "Update on your Locum GNC application",
    html: wrap(
      `Thank you, ${application.name.split(" ")[0] || "there"}`,
      `<p style="margin:0 0 12px;">Thank you for applying for <strong>${escapeHtml(application.position || "the role")}</strong>.</p>
       <p style="margin:0 0 12px;">On this occasion we are not taking your application further. We will keep your details on file and contact you when a suitable role comes up.</p>
       <p style="margin:0 0 12px;">You are welcome to reply with any questions.</p>
       <p style="margin:16px 0 0;color:#576a7d;font-size:13px;">Reference: LG-${application.id}</p>`,
    ),
  });

  return internal || applicant;
}
