-- The person offering a lead rates it too: 3 (strong) to 1 (weak).
-- The need owner's own rating (strength) still wins wherever both exist.
alter table leads add column if not exists giver_strength integer check (giver_strength between 1 and 3);
