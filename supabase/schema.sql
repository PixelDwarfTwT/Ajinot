-- AJINOT portfolio schema. Keep public read enabled for the live portfolio;
-- grant the portfolio_owner app_metadata claim only to the owner's Auth user.
create extension if not exists pgcrypto;

create or replace function public.is_portfolio_owner()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'portfolio_role', '') = 'owner';
$$;

-- Keep empty legacy Birthday App policies compatible with AJINOT's trusted
-- owner claim without exposing a SECURITY DEFINER RPC.
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'portfolio_role', '') = 'owner';
$$;

create table if not exists public.profile_settings (
  id text primary key check (id = 'owner'),
  profile jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.experience_items (
  id text primary key,
  title text not null,
  organization text not null,
  category text not null,
  start_date text not null default '',
  end_date text not null default '',
  summary text not null default '',
  highlights text[] not null default '{}',
  tools text[] not null default '{}',
  published boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.photography_collections (
  id text primary key,
  collection_index text not null,
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  date text not null default '',
  location text not null default '',
  cover_photo_id text,
  published boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.photography_photos (
  id text primary key,
  collection_id text not null references public.photography_collections(id) on delete cascade,
  src text not null,
  alt text not null default '',
  caption text not null default '',
  camera text not null default '',
  lens text not null default '',
  settings text not null default '',
  published boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.design_works (
  id text primary key,
  title text not null,
  category text not null default '',
  year text not null default '',
  description text not null default '',
  tools text[] not null default '{}',
  images text[] not null default '{}',
  published boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists experience_items_sort_order_idx on public.experience_items(sort_order);
create index if not exists photography_collections_sort_order_idx on public.photography_collections(sort_order);
create index if not exists photography_photos_collection_sort_idx on public.photography_photos(collection_id, sort_order);
create index if not exists design_works_sort_order_idx on public.design_works(sort_order);

alter table public.profile_settings enable row level security;
alter table public.experience_items enable row level security;
alter table public.photography_collections enable row level security;
alter table public.photography_photos enable row level security;
alter table public.design_works enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.profile_settings, public.experience_items, public.photography_collections, public.photography_photos, public.design_works to anon, authenticated;
grant insert, update, delete on public.profile_settings, public.experience_items, public.photography_collections, public.photography_photos, public.design_works to authenticated;

drop policy if exists "Public can read portfolio profile" on public.profile_settings;
create policy "Public can read portfolio profile" on public.profile_settings for select to anon, authenticated using (true);
drop policy if exists "Owner inserts portfolio profile" on public.profile_settings;
create policy "Owner inserts portfolio profile" on public.profile_settings for insert to authenticated with check ((select public.is_portfolio_owner()));
drop policy if exists "Owner updates portfolio profile" on public.profile_settings;
create policy "Owner updates portfolio profile" on public.profile_settings for update to authenticated using ((select public.is_portfolio_owner())) with check ((select public.is_portfolio_owner()));
drop policy if exists "Owner deletes portfolio profile" on public.profile_settings;
create policy "Owner deletes portfolio profile" on public.profile_settings for delete to authenticated using ((select public.is_portfolio_owner()));

drop policy if exists "Public can read published experience" on public.experience_items;
create policy "Public can read published experience" on public.experience_items for select to anon, authenticated using (published or (select public.is_portfolio_owner()));
drop policy if exists "Owner inserts experience" on public.experience_items;
create policy "Owner inserts experience" on public.experience_items for insert to authenticated with check ((select public.is_portfolio_owner()));
drop policy if exists "Owner updates experience" on public.experience_items;
create policy "Owner updates experience" on public.experience_items for update to authenticated using ((select public.is_portfolio_owner())) with check ((select public.is_portfolio_owner()));
drop policy if exists "Owner deletes experience" on public.experience_items;
create policy "Owner deletes experience" on public.experience_items for delete to authenticated using ((select public.is_portfolio_owner()));

drop policy if exists "Public can read published photography collections" on public.photography_collections;
create policy "Public can read published photography collections" on public.photography_collections for select to anon, authenticated using (published or (select public.is_portfolio_owner()));
drop policy if exists "Owner inserts photography collections" on public.photography_collections;
create policy "Owner inserts photography collections" on public.photography_collections for insert to authenticated with check ((select public.is_portfolio_owner()));
drop policy if exists "Owner updates photography collections" on public.photography_collections;
create policy "Owner updates photography collections" on public.photography_collections for update to authenticated using ((select public.is_portfolio_owner())) with check ((select public.is_portfolio_owner()));
drop policy if exists "Owner deletes photography collections" on public.photography_collections;
create policy "Owner deletes photography collections" on public.photography_collections for delete to authenticated using ((select public.is_portfolio_owner()));

drop policy if exists "Public can read published photography photos" on public.photography_photos;
create policy "Public can read published photography photos" on public.photography_photos for select to anon, authenticated using (
  (published and exists (
    select 1 from public.photography_collections as collection
    where collection.id = photography_photos.collection_id and collection.published
  )) or (select public.is_portfolio_owner())
);
drop policy if exists "Owner inserts photography photos" on public.photography_photos;
create policy "Owner inserts photography photos" on public.photography_photos for insert to authenticated with check ((select public.is_portfolio_owner()));
drop policy if exists "Owner updates photography photos" on public.photography_photos;
create policy "Owner updates photography photos" on public.photography_photos for update to authenticated using ((select public.is_portfolio_owner())) with check ((select public.is_portfolio_owner()));
drop policy if exists "Owner deletes photography photos" on public.photography_photos;
create policy "Owner deletes photography photos" on public.photography_photos for delete to authenticated using ((select public.is_portfolio_owner()));

drop policy if exists "Public can read published design works" on public.design_works;
create policy "Public can read published design works" on public.design_works for select to anon, authenticated using (published or (select public.is_portfolio_owner()));
drop policy if exists "Owner inserts design works" on public.design_works;
create policy "Owner inserts design works" on public.design_works for insert to authenticated with check ((select public.is_portfolio_owner()));
drop policy if exists "Owner updates design works" on public.design_works;
create policy "Owner updates design works" on public.design_works for update to authenticated using ((select public.is_portfolio_owner())) with check ((select public.is_portfolio_owner()));
drop policy if exists "Owner deletes design works" on public.design_works;
create policy "Owner deletes design works" on public.design_works for delete to authenticated using ((select public.is_portfolio_owner()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media', 'portfolio-media', true, 15728640, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media" on storage.objects for select to anon, authenticated using (bucket_id = 'portfolio-media');
drop policy if exists "Portfolio owner can upload media" on storage.objects;
create policy "Portfolio owner can upload media" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio-media' and public.is_portfolio_owner());
drop policy if exists "Portfolio owner can update media" on storage.objects;
create policy "Portfolio owner can update media" on storage.objects for update to authenticated using (bucket_id = 'portfolio-media' and public.is_portfolio_owner()) with check (bucket_id = 'portfolio-media' and public.is_portfolio_owner());
drop policy if exists "Portfolio owner can delete media" on storage.objects;
create policy "Portfolio owner can delete media" on storage.objects for delete to authenticated using (bucket_id = 'portfolio-media' and public.is_portfolio_owner());

-- In Supabase Auth, create the owner's email/password user, disable public
-- sign-ups, then set app_metadata.portfolio_role = "owner" for that user.
