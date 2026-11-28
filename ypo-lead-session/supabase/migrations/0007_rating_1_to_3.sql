-- Leads are rated 1 to 3 (3 = strong, 1 = weak) instead of 1 to 5.
-- Existing ratings are mapped once: 5 and 4 -> 3, 3 -> 2, 2 and 1 -> 1.
-- Guarded so running this file again never re-maps ratings that are already on the 1-3 scale.
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conrelid = 'leads'::regclass and conname = 'leads_strength_check'
      and pg_get_constraintdef(oid) like '%5%'
  ) then
    alter table leads drop constraint leads_strength_check;
    update leads set strength = case when strength >= 4 then 3 when strength = 3 then 2 else 1 end where strength is not null;
    update lead_history set strength = case when strength >= 4 then 3 when strength = 3 then 2 else 1 end where strength is not null;
    alter table leads add constraint leads_strength_check check (strength between 1 and 3);
  end if;
end $$;
