import "server-only";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

interface ContactEmailData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function sendContactEmail(data: ContactEmailData): Promise<void> {
  const { name, email, subject, message } = data;

  const from = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";
  const to = process.env.RESEND_TO_EMAIL ?? "support@greenhabits.me";

  const { error } = await resend.emails.send({
    from,
    to,
    replyTo: email,
    subject: `[Contact] ${subject} — from ${name}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a">
        <div style="background:#16a34a;padding:24px 32px;border-radius:8px 8px 0 0">
          <h2 style="margin:0;color:#fff;font-size:20px">New Contact Form Submission</h2>
        </div>
        <div style="background:#f9f9f9;padding:32px;border:1px solid #e5e5e5;border-top:none;border-radius:0 0 8px 8px">
          <table style="width:100%;border-collapse:collapse">
            <tr>
              <td style="padding:8px 0;font-weight:600;width:80px;vertical-align:top;color:#555">Name</td>
              <td style="padding:8px 0">${escapeHtml(name)}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;font-weight:600;vertical-align:top;color:#555">Email</td>
              <td style="padding:8px 0">
                <a href="mailto:${escapeHtml(email)}" style="color:#16a34a">${escapeHtml(email)}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 0;font-weight:600;vertical-align:top;color:#555">Subject</td>
              <td style="padding:8px 0;text-transform:capitalize">${escapeHtml(subject)}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;font-weight:600;vertical-align:top;color:#555">Message</td>
              <td style="padding:8px 0;white-space:pre-wrap;line-height:1.6">${escapeHtml(message)}</td>
            </tr>
          </table>
          <hr style="margin:24px 0;border:none;border-top:1px solid #e5e5e5" />
          <p style="margin:0;font-size:12px;color:#888">
            Sent via <a href="https://greenhabits.me/contact" style="color:#16a34a">greenhabits.me/contact</a>
          </p>
        </div>
      </div>
    `,
  });

  if (error) {
    throw new Error(`Failed to send contact email: ${error.message}`);
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
