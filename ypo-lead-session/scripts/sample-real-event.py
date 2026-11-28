# Builds SQL that adds 20 made-up members (with needs and leads) to the real event for testing.
# All sample people use @example.com emails, so supabase/remove-sample-data.sql can remove them cleanly.
import json, random, uuid
random.seed(20270120)
PEOPLE = [
 ("Daniel Brooks","Pacific One Integrated","fundraising","Growth equity for a $25M expansion","Profitable home-services platform in 9 states; want 2–3 growth investors who know roll-ups."),
 ("Aisha Rahman","Dubai","professional_services","A transfer-pricing tax advisor","Setting up a GCC holding company; need someone who has done US–UAE structures."),
 ("Kevin O'Neill","Boston","other","Introductions to university hospital buyers","Medical device startup with FDA clearance; looking for procurement contacts."),
 ("Sophie Laurent","London","fundraising","Family offices interested in climate tech","Raising a $12M Series A for battery recycling."),
 ("Marco Bianchi","New York","professional_services","An employment lawyer for a 400-person reorg","Restructuring two divisions this spring and want to do it right."),
 ("Grace Kim","Southern California","other","Peer CEO who has sold to private equity","Weighing a PE offer for my logistics company; want an honest experience share."),
 ("Rafael Moreno","Miami","fundraising","Debt financing for a $40M real estate project","Mixed-use development in Coral Gables; construction loan needed by Q3."),
 ("Hannah Weiss","Chicago","professional_services","A fractional CMO for a B2B SaaS company","$8M ARR, no marketing leader yet."),
 ("Samuel Adeyemi","Atlanta","other","Distribution partners in West Africa","Consumer packaged goods brand expanding to Nigeria and Ghana."),
 ("Olivia Chen","San Francisco","fundraising","Board member with fintech experience","Series B payments company; want an operator on the board."),
 ("Ethan Walker","Dallas","professional_services","An M&A advisor for a $60M sale","Industrial services business, owner-operated for 20 years."),
 ("Isabella Rossi","Toronto","other","Advice on expanding into the US","Canadian food manufacturer; first US plant under consideration."),
 ("Noah Fischer","Denver","professional_services","Cybersecurity firm for a SOC 2 audit","Enterprise customers are asking for SOC 2 Type II within six months."),
 ("Layla Haddad","Pacific One Integrated","fundraising","Donors for a scholarship foundation","Raising $3M to fund first-generation college students."),
 ("Lucas Martins","São Paulo","other","Partners for a Latin American e-commerce launch","DTC apparel brand entering Brazil and Mexico."),
 ("Emma Johansson","Stockholm","professional_services","An executive search firm for a CFO","Pre-IPO company; need a public-company CFO."),
 ("Arjun Mehta","Mumbai","other","Customers in US healthcare for an AI coding tool","Medical-coding automation with strong accuracy data."),
 ("Chloe Dubois","Paris","fundraising","Investors for a luxury hospitality fund","€50M fund for boutique hotels in southern Europe."),
 ("Benjamin Scott","Seattle","other","A peer who has navigated a founder transition","Moving from CEO to chair; want to hear how others handled it."),
 ("Mia Thompson","Nashville","professional_services","An insurance broker for a music festival","Multi-day festival with 40,000 attendees; current broker is leaving."),
]
NOTES = ["My brother-in-law runs a family office in this space", "I know the head of procurement there", "Our firm did exactly this last year", "Happy to share my experience", "I can introduce you to two people", "Great CFO search partner I trust", "We used a terrific broker", "", "", "Former colleague is a perfect fit"]
ev = "(select id from events where slug = 'ypo-week-2-lead-session')"
ids = [str(uuid.uuid4()) for _ in PEOPLE]; needs = [str(uuid.uuid4()) for _ in PEOPLE]
q = lambda v: "null" if v is None else (str(v) if isinstance(v, int) else "'" + v.replace("'", "''") + "'")
sql = ["-- 20 sample members for testing the real event (remove with supabase/remove-sample-data.sql)"]
sql.append(f"delete from participants where event_id = {ev} and email like '%@example.com';")
for i, (name, chapter, cat, title, desc) in enumerate(PEOPLE):
    email = name.lower().replace("'", "").replace(" ", ".") + "@example.com"
    sql.append(f"insert into participants (id, event_id, name, email, chapter, role, presentation_order) values ({q(ids[i])}, {ev}, {q(name)}, {q(email)}, {q(chapter)}, 'participant', (select coalesce(max(presentation_order),0)+1 from participants where event_id = {ev}));")
    sql.append(f"insert into needs (id, participant_id, event_id, category, title, description) values ({q(needs[i])}, {q(ids[i])}, {ev}, {q(cat)}, {q(title)}, {q(desc)});")
pairs = set()
while len(pairs) < 34:
    o, g = random.randrange(20), random.randrange(20)
    if o != g: pairs.add((o, g))
for o, g in sorted(pairs):
    strength = random.choice([3, 3, 2, 2, 1, None])
    note = random.choice(NOTES)
    source = "giver" if (strength is None or note) else "owner"
    sql.append(f"insert into leads (need_id, giver_participant_id, strength, source, giver_note, recorded_by) values ({q(needs[o])}, {q(ids[g])}, {q(strength)}, {q(source)}, {q(note)}, {q(ids[o])});")
sql.append(f"select (select count(*) from participants where event_id = {ev}) as people, (select count(*) from leads l join needs n on n.id = l.need_id where n.event_id = {ev}) as leads;")
print(json.dumps({"query": "\n".join(sql)}))
