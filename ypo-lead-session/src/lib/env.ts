// Central place for configuration. Optional services fall back to safe local behaviour.
export const env = {
  databaseUrl: process.env.DATABASE_URL ?? "",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  anthropicKey: process.env.ANTHROPIC_API_KEY ?? "",
  anthropicModel: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
  resendKey: process.env.RESEND_API_KEY ?? "",
  emailFrom: process.env.EMAIL_FROM || "YPO Lead Session <onboarding@resend.dev>",
  // Sending through a Gmail account (app password) needs no domain. When set, it is used instead of Resend.
  gmailUser: (process.env.GMAIL_USER ?? "").trim(),
  gmailAppPassword: (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, ""),
  emailSenderName: process.env.EMAIL_SENDER_NAME || "YPO Lead Session",
  // On Vercel, fall back to the project's production address so APP_BASE_URL is optional.
  appBaseUrl: (
    process.env.APP_BASE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "http://localhost:3100"
  ).replace(/\/$/, ""),
  adminEmails: (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  adminPin: process.env.ADMIN_PIN ?? "",
  sessionSecret: process.env.SESSION_SECRET ?? "",
  cronSecret: process.env.CRON_SECRET ?? "",
  aiMock: process.env.AI_MOCK === "1" || !process.env.ANTHROPIC_API_KEY,
  emailMock:
    process.env.EMAIL_MOCK === "1" ||
    (!process.env.RESEND_API_KEY && !(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD)),
  allowTestClock: process.env.ALLOW_TEST_CLOCK === "1",
};

/** Which service sends email: Gmail if its two settings are present, else Resend, else nothing (logged only). */
export function emailProvider(): "gmail" | "resend" | "mock" {
  if (env.emailMock) return "mock";
  return env.gmailUser && env.gmailAppPassword ? "gmail" : "resend";
}

export const DEFAULT_EVENT_SLUG = "ypo-week-2-lead-session";

export function isAdminEmail(email: string | null | undefined): boolean {
  return !!email && env.adminEmails.includes(email.trim().toLowerCase());
}
