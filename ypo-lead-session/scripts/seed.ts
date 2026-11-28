// Creates (or resets) a separate demo event at /e/demo for rehearsing. Never touches the real event.
import postgres from "postgres";
import { LEADS, NOTES, PEOPLE } from "./demo-data";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const sql = postgres(url, { max: 1, onnotice: () => {} });
  try {
    await sql.begin(async (tx) => {
      await tx`delete from events where slug = 'demo'`;
      const [event] = await tx<{ id: string }[]>`
        insert into events (slug, title, location, starts_at, ends_at, timezone, status, send_delay_minutes)
        values ('demo', 'DEMO · HBS YPO · Lead Session rehearsal', 'Tata 100 (downstairs)',
          date_trunc('hour', now()) , null, 'America/New_York', 'live', 30)
        returning id`;
      const ids: string[] = [];
      for (const [i, [name, chapter, category, title, description]] of PEOPLE.entries()) {
        const email = `${name.split(" ")[0].toLowerCase()}@example.com`;
        const [p] = await tx<{ id: string }[]>`
          insert into participants (event_id, name, email, chapter, role, presentation_order)
          values (${event.id}, ${name}, ${email}, ${chapter}, 'participant', ${i + 1}) returning id`;
        ids.push(p.id);
        await tx`insert into needs (participant_id, event_id, category, title, description) values (${p.id}, ${event.id}, ${category}, ${title}, ${description})`;
      }
      const needIds = await tx<{ id: string; participant_id: string }[]>`select id, participant_id from needs where event_id = ${event.id}`;
      const needOf = new Map(needIds.map((n) => [n.participant_id, n.id]));
      for (const [owner, giver, strength, note] of LEADS) {
        await tx`
          insert into leads (need_id, giver_participant_id, strength, source, giver_note, recorded_by)
          values (${needOf.get(ids[owner])!}, ${ids[giver]}, ${strength}, ${note ? "giver" : "owner"}, ${note}, ${ids[owner]})`;
      }
      for (const [owner, author, body, visibility] of NOTES) {
        await tx`insert into notes (need_id, author_participant_id, body, visibility) values (${needOf.get(ids[owner])!}, ${ids[author]}, ${body}, ${visibility})`;
      }
      await tx`update events set current_presenter_id = ${ids[0]} where id = ${event.id}`;
    });
    console.log("Demo event ready: /e/demo (sign in as alex@example.com, or any of the 12 first names @example.com)");
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
