-- Removes the made-up sample members (all @example.com emails) from the real January 20 event,
-- along with their needs, leads and notes. Real registrations are not touched.
delete from participants
where event_id = (select id from events where slug = 'ypo-week-2-lead-session')
  and email like '%@example.com';
