-- Run this in Supabase → SQL Editor → New Query → click Run

create table reels (
  id uuid default gen_random_uuid() primary key,
  url text not null,
  note text,
  reactions jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table reels enable row level security;

create policy "Anyone can read reels" on reels for select using (true);
create policy "Anyone can insert reels" on reels for insert with check (true);
create policy "Anyone can update reels" on reels for update using (true);
create policy "Anyone can delete reels" on reels for delete using (true);

alter publication supabase_realtime add table reels;
