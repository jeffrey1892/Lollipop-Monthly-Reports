// The "How it works" walkthrough: one page per feature, short enough to read at a glance.
export const TITLE_MAX = 24; // characters
export const BODY_MAX = 120; // characters

export interface WalkthroughStep {
  icon: string;
  title: string;
  body: string;
}

function untilLabel(date: string | null): string {
  if (!date) return "for 30 days";
  const d = new Date(`${date}T12:00:00Z`);
  return `through ${d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}`;
}

function sendLabel(opts: { sendDelayMinutes: number; summariesSendAt: string | null; timezone: string }): string {
  if (!opts.summariesSendAt) return `${opts.sendDelayMinutes} minutes after the session closes`;
  const day = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: opts.timezone }).format(new Date(opts.summariesSendAt));
  return `On ${day}`;
}

export function walkthroughSteps(opts: { sendDelayMinutes: number; signInUntil: string | null; summariesSendAt: string | null; timezone: string }): WalkthroughStep[] {
  return [
    {
      icon: "✍️",
      title: "Share your need",
      body: "Tell the group what would help you most. Edit it any time on My Need until the session closes.",
    },
    {
      icon: "🎤",
      title: "During the session",
      body: "Phones down. Raise your hand and hold up your name tag if you can help. On your turn, snap one photo of the hands.",
    },
    {
      icon: "✅",
      title: "Check your leads",
      body: "After the session, open My Need and tick each person in your photo. Rate each lead 3 (strong) to 1 (weak).",
    },
    {
      icon: "🙋",
      title: "Offer a lead",
      body: "Can you help someone? Browse the Index, tick “I have a lead for…”, rate it and add a quick note.",
    },
    {
      icon: "📇",
      title: "Browse the Index",
      body: "The Index tab lists every need by category. Search by name, chapter or keyword.",
    },
    {
      icon: "📝",
      title: "Take notes",
      body: "Jot notes on any need. They stay private unless you switch them to Shared.",
    },
    {
      icon: "✉️",
      title: "Draft follow-ups",
      body: "On My Need, tap Draft email next to each lead, then copy it into your own email.",
    },
    {
      icon: "📬",
      title: "Get your summary",
      body: `${sendLabel(opts)}, we email your leads and drafts. You stay signed in ${untilLabel(opts.signInUntil)}.`,
    },
  ];
}
