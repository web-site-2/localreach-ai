import { Resend } from "resend";
import nodemailer from "nodemailer";
import type { EmailProvider } from "@prisma/client";
import { logger } from "@/lib/logger";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  provider: EmailProvider;
  trackingId?: string;
  replyTo?: string;
}

function wrapWithTracking(html: string, trackingId: string, baseUrl: string): string {
  const pixel = `<img src="${baseUrl}/api/track/open/${trackingId}" width="1" height="1" alt="" style="display:none" />`;
  const trackedHtml = html.replace(
    /href="(https?:\/\/[^"]+)"/g,
    (_, url) => `href="${baseUrl}/api/track/click/${trackingId}?url=${encodeURIComponent(url)}"`
  );
  return trackedHtml + pixel;
}

export async function sendEmail(params: SendEmailParams): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const from = process.env.RESEND_FROM_EMAIL ?? process.env.SMTP_FROM ?? "outreach@localreach.ai";

  const html = params.trackingId
    ? wrapWithTracking(params.html, params.trackingId, baseUrl)
    : params.html;

  const unsubscribeFooter = `
    <hr style="margin-top: 32px; border: none; border-top: 1px solid #e5e7eb;" />
    <p style="font-size: 12px; color: #9ca3af;">
      <a href="${baseUrl}/api/unsubscribe?email=${encodeURIComponent(params.to)}">Unsubscribe</a>
    </p>
  `;

  const fullHtml = html + unsubscribeFooter;

  try {
    switch (params.provider) {
      case "RESEND":
        return await sendViaResend({ ...params, html: fullHtml, from });
      case "SMTP":
        return await sendViaSMTP({ ...params, html: fullHtml, from });
      case "SENDGRID":
        return await sendViaSendGrid({ ...params, html: fullHtml, from });
      default:
        return { success: false, error: "Unknown email provider" };
    }
  } catch (error) {
    logger.error("Email send failed", { error, to: params.to });
    return { success: false, error: String(error) };
  }
}

async function sendViaResend(params: SendEmailParams & { from: string }) {
  if (!resend) {
    logger.warn("Resend not configured, simulating send");
    return { success: true, messageId: `mock_${Date.now()}` };
  }

  const result = await resend.emails.send({
    from: params.from,
    to: params.to,
    subject: params.subject,
    html: params.html,
    replyTo: params.replyTo,
  });

  if (result.error) {
    return { success: false, error: result.error.message };
  }

  return { success: true, messageId: result.data?.id };
}

async function sendViaSMTP(params: SendEmailParams & { from: string }) {
  if (!process.env.SMTP_HOST) {
    logger.warn("SMTP not configured, simulating send");
    return { success: true, messageId: `mock_smtp_${Date.now()}` };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT ?? "587", 10),
    secure: process.env.SMTP_PORT === "465",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  const info = await transporter.sendMail({
    from: params.from,
    to: params.to,
    subject: params.subject,
    html: params.html,
    replyTo: params.replyTo,
  });

  return { success: true, messageId: info.messageId };
}

async function sendViaSendGrid(params: SendEmailParams & { from: string }) {
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) {
    logger.warn("SendGrid not configured, simulating send");
    return { success: true, messageId: `mock_sg_${Date.now()}` };
  }

  const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: params.to }] }],
      from: { email: params.from },
      subject: params.subject,
      content: [{ type: "text/html", value: params.html }],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    return { success: false, error };
  }

  return { success: true, messageId: response.headers.get("x-message-id") ?? undefined };
}

export function messageToHtml(text: string): string {
  return text
    .split("\n")
    .map((line) => `<p style="margin: 0 0 12px 0; line-height: 1.6;">${line || "&nbsp;"}</p>`)
    .join("");
}
