-- One row for each visit: only the page and the time, nothing about the visitor.
create table if not exists public.visits (
  id bigint generated always as identity primary key,
  page text not null,
  created_at timestamptz not null default now(),
  constraint visits_page_length check (char_length(page) between 1 and 200)
);

alter table public.visits enable row level security;

-- The website may add a visit, but nobody can read, change or delete visits from the website.
revoke all on public.visits from anon, authenticated;
grant insert (page) on public.visits to anon;

drop policy if exists "The website can add visits" on public.visits;
create policy "The website can add visits"
  on public.visits
  for insert
  to anon
  with check (true);
