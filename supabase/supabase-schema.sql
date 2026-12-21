create extension if not exists pgcrypto;

create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('photo', 'song')),
  title text,
  artist text,
  message text,
  caption text,
  date text,
  storage_path text not null,
  public_url text not null,
  created_at timestamptz not null default now()
);

alter table public.media_items enable row level security;

grant usage on schema public to anon;
grant select, insert, delete on public.media_items to anon;

drop policy if exists "Public can read media" on public.media_items;
create policy "Public can read media"
on public.media_items
for select
using (true);

drop policy if exists "Public can add media" on public.media_items;
create policy "Public can add media"
on public.media_items
for insert
with check (true);

drop policy if exists "Public can delete media" on public.media_items;
create policy "Public can delete media"
on public.media_items
for delete
using (true);

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read media files" on storage.objects;
create policy "Public can read media files"
on storage.objects
for select
using (bucket_id = 'media');

drop policy if exists "Public can upload media files" on storage.objects;
create policy "Public can upload media files"
on storage.objects
for insert
with check (bucket_id = 'media');

drop policy if exists "Public can delete media files" on storage.objects;
create policy "Public can delete media files"
on storage.objects
for delete
using (bucket_id = 'media');
