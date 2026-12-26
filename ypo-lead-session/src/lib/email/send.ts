import nodemailer, { type Transporter } from "nodemailer";
import { Resend } from "resend";
import { sql } from "../db";
import { emailProvider, env } from "../env";

export interface OutgoingEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
  kind: "personal" | "digest" | "test" | "deck";
  attachments?: { filename: string; content: Buffer }[];
  eventId?: string | null;
  participantId?: string | null;
}

let resend: Resend | null = null;
let gmail: Transporter | null = null;

async function sendViaGmail(msg: OutgoingEmail): Promise<string | null> {
  gmail ??= nodemailer.createTransport({
    // The host/port overrides exist only so tests can point at a local mail catcher.
    host: process.env.GMAIL_SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.GMAIL_SMTP_PORT || 465),
    secure: !process.env.GMAIL_SMTP_HOST,
    auth: { user: env.gmailUser, pass: env.gmailAppPassword },
  });
  const info = await gmail.sendMail({
    from: { name: env.emailSenderName, address: env.gmailUser },
    to: msg.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
    attachments: msg.attachments?.map((a) => ({ filename: a.filename, content: a.content })),
  });
  if (info.rejected?.length) throw new Error(`Email to ${msg.to} was rejected by Gmail`);
  return info.messageId ?? null;
}

/**
 * Sends one email through Gmail (GMAIL_USER + GMAIL_APP_PASSWORD) or Resend (RESEND_API_KEY).
 * With neither (or EMAIL_MOCK=1) it is only logged. Every send is recorded in email_log.
 */
export async function sendEmail(msg: OutgoingEmail): Promise<{ id: string | null; mocked: boolean }> {
  let id: string | null = null;
  const mocked = env.emailMock;
  if (!mocked && emailProvider() === "gmail") {
    id = await sendViaGmail(msg);
  } else if (!mocked) {
    resend ??= new Resend(env.resendKey);
    const { data, error } = await resend.emails.send({
      from: env.emailFrom,
      to: msg.to,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      attachments: msg.attachments?.map((a) => ({ filename: a.filename, content: a.content })),
    });
    if (error) throw new Error(`Email to ${msg.to} failed: ${error.message}`);
    id = data?.id ?? null;
  } else {
    console.log(`[email:mock] ${msg.kind} → ${msg.to}: ${msg.subject}`);
  }
  await sql`
    insert into email_log (event_id, participant_id, kind, to_email, subject, html, text_body, provider_id, mocked, attachment_names)
    values (${msg.eventId ?? null}, ${msg.participantId ?? null}, ${msg.kind}, ${msg.to}, ${msg.subject}, ${msg.html}, ${msg.text}, ${id}, ${mocked},
      ${msg.attachments?.map((a) => a.filename).join(", ") ?? null})`;
  return { id, mocked };
}
