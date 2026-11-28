// Demo people, needs and leads for the /e/demo rehearsal event. Used by seed.ts and build-setup-sql.ts.
export const PEOPLE: [string, string, string, string, string][] = [
  // name, chapter, category, title, description
  ["Alex Rivera", "Boston", "fundraising", "Intros to family offices for a $15M growth round", "Healthcare services roll-up, $40M revenue, profitable. Looking for 2–3 family offices that write $2–5M checks."],
  ["Priya Shah", "New York", "professional_services", "A great M&A lawyer for a carve-out", "Selling a division to a strategic buyer. Need deal counsel with carve-out experience by March."],
  ["Marcus Lee", "Chicago", "other", "Head of Sales who has scaled B2B SaaS from $10M to $50M", "Two failed hires. Want referrals to proven sales leaders, ideally Midwest-based."],
  ["Hannah Okafor", "Atlanta", "fundraising", "Lenders for a $20M asset-based facility", "Manufacturing business with strong receivables; current bank is pulling back."],
  ["Diego Alvarez", "Boston", "professional_services", "Fractional CFO with PE-exit experience", "Preparing for a sale in 18 months and need to professionalize finance."],
  ["Sofia Rossi", "New York", "other", "Introductions to hospital system procurement leaders", "We sell sterilization equipment and need warm intros at large health systems."],
  ["James Carter", "Chicago", "fundraising", "Board member with consumer brand experience", "Raising a Series B for a beverage brand; want an operator on the board."],
  ["Mei Chen", "Atlanta", "professional_services", "Executive search firm for a COO", "Founder-led company of 300 people needs its first COO."],
  ["Omar Haddad", "Boston", "other", "Advice on expanding into Mexico", "Logistics company considering a Monterrey facility; want to talk to people who have done it."],
  ["Laura Bennett", "New York", "fundraising", "Donors for a youth entrepreneurship nonprofit", "Raising $2M for a new program; looking for foundation and individual donor intros."],
  ["Tom Nguyen", "Chicago", "professional_services", "Cybersecurity firm for a SOC 2 audit", "Enterprise customers are asking for SOC 2 Type II within six months."],
  ["Rachel Green", "Atlanta", "other", "A peer CEO who has navigated a family succession", "Second-generation CEO planning transition with siblings involved."],
];

export const LEADS: [number, number, number | null, string][] = [
  // need owner index, giver index, strength, giver note
  [0, 2, 3, "My cousin runs a family office in Wellesley"],
  [0, 4, 2, ""],
  [0, 9, null, "I know two healthcare-focused family offices"],
  [1, 6, 3, "Our counsel did our carve-out last year"],
  [1, 10, 1, ""],
  [2, 7, 3, "We placed a CRO who fits this exactly"],
  [3, 0, 3, "My bank's ABL group is very active"],
  [3, 5, null, ""],
  [5, 1, 3, "I sit on the board of a large hospital system"],
  [6, 11, 2, ""],
  [7, 3, 3, "Spencer Stuart partner I trust"],
  [8, 6, null, "We opened in Monterrey in 2022"],
  [9, 8, 1, ""],
  [10, 2, 3, "Used a great firm for our SOC 2"],
];

export const NOTES: [number, number, string, "shared" | "private"][] = [
  // need owner index, author index, body, visibility
  [0, 1, "Ask about their Florida expansion too.", "shared"],
  [0, 3, "Possible co-investor angle for us.", "private"],
  [2, 0, "Check LinkedIn for ex-Salesforce leaders in Chicago.", "shared"],
];
