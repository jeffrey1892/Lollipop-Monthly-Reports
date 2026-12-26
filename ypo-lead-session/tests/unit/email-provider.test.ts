import { afterEach, describe, expect, it, vi } from "vitest";

const KEYS = ["EMAIL_MOCK", "RESEND_API_KEY", "GMAIL_USER", "GMAIL_APP_PASSWORD"] as const;
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));

async function providerWith(vars: Partial<Record<(typeof KEYS)[number], string>>) {
  for (const k of KEYS) delete process.env[k];
  Object.assign(process.env, vars);
  vi.resetModules();
  const mod = await import("@/lib/env");
  return { provider: mod.emailProvider(), env: mod.env };
}

afterEach(() => {
  for (const k of KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
  vi.resetModules();
});

describe("email provider", () => {
  it("logs only when nothing is set up", async () => {
    expect((await providerWith({})).provider).toBe("mock");
  });
  it("uses Resend when only its key is set", async () => {
    expect((await providerWith({ RESEND_API_KEY: "re_x" })).provider).toBe("resend");
  });
  it("prefers Gmail when both Gmail settings are set, and strips spaces from the app password", async () => {
    const r = await providerWith({ RESEND_API_KEY: "re_x", GMAIL_USER: "me@gmail.com", GMAIL_APP_PASSWORD: "abcd efgh ijkl mnop" });
    expect(r.provider).toBe("gmail");
    expect(r.env.gmailAppPassword).toBe("abcdefghijklmnop");
  });
  it("needs both Gmail settings", async () => {
    expect((await providerWith({ GMAIL_USER: "me@gmail.com" })).provider).toBe("mock");
  });
  it("EMAIL_MOCK=1 always wins", async () => {
    expect((await providerWith({ EMAIL_MOCK: "1", GMAIL_USER: "me@gmail.com", GMAIL_APP_PASSWORD: "x" })).provider).toBe("mock");
  });
});
