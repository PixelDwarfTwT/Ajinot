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
  portfolio_initialized boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.profile_settings add column if not exists portfolio_initialized boolean not null default false;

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

-- Older profile-only saves did not write the content tables. Keep their seed
-- fallback until a full snapshot save initializes all portfolio sections.
update public.profile_settings as settings
set portfolio_initialized = (
  exists (select 1 from public.experience_items)
  or exists (select 1 from public.photography_collections)
  or exists (select 1 from public.photography_photos)
  or exists (select 1 from public.design_works)
)
where settings.id = 'owner';

-- Convert legacy public object URLs to private bucket references before the
-- bucket is locked down. The app signs these references when it loads them.
update public.photography_photos
set src = regexp_replace(src, '^https?://[^/]+/storage/v1/object/public/portfolio-media/', 'storage://portfolio-media/')
where src ~ '^https?://[^/]+/storage/v1/object/public/portfolio-media/';

update public.design_works as work
set images = array(
  select regexp_replace(image.value, '^https?://[^/]+/storage/v1/object/public/portfolio-media/', 'storage://portfolio-media/')
  from unnest(work.images) with ordinality as image(value, ordinal)
  order by image.ordinal
)
where exists (
  select 1 from unnest(work.images) as image(value)
  where image.value ~ '^https?://[^/]+/storage/v1/object/public/portfolio-media/'
);

update public.profile_settings
set profile = jsonb_set(
  profile,
  '{avatar}',
  to_jsonb(regexp_replace(profile ->> 'avatar', '^https?://[^/]+/storage/v1/object/public/portfolio-media/', 'storage://portfolio-media/')),
  false
)
where profile ->> 'avatar' ~ '^https?://[^/]+/storage/v1/object/public/portfolio-media/';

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
revoke insert, update, delete on public.profile_settings, public.experience_items, public.photography_collections, public.photography_photos, public.design_works from anon, authenticated;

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
values ('portfolio-media', 'portfolio-media', false, 15728640, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view portfolio media" on storage.objects;
drop policy if exists "Public can view published portfolio media" on storage.objects;
create policy "Public can view published portfolio media" on storage.objects for select to anon, authenticated using (
  bucket_id = 'portfolio-media' and (
    (select public.is_portfolio_owner())
    or exists (
      select 1 from public.photography_photos as photo
      join public.photography_collections as collection on collection.id = photo.collection_id
      where photo.src = 'storage://portfolio-media/' || storage.objects.name
        and photo.published and collection.published
    )
    or exists (
      select 1 from public.design_works as design
      where design.published and design.images @> array['storage://portfolio-media/' || storage.objects.name]
    )
    or exists (
      select 1 from public.profile_settings as settings
      where settings.profile ->> 'avatar' = 'storage://portfolio-media/' || storage.objects.name
    )
  )
);
drop policy if exists "Portfolio owner can upload media" on storage.objects;
create policy "Portfolio owner can upload media" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio-media' and public.is_portfolio_owner());
drop policy if exists "Portfolio owner can update media" on storage.objects;
create policy "Portfolio owner can update media" on storage.objects for update to authenticated using (bucket_id = 'portfolio-media' and public.is_portfolio_owner()) with check (bucket_id = 'portfolio-media' and public.is_portfolio_owner());
drop policy if exists "Portfolio owner can delete media" on storage.objects;
create policy "Portfolio owner can delete media" on storage.objects for delete to authenticated using (bucket_id = 'portfolio-media' and public.is_portfolio_owner());

-- In Supabase Auth, create the owner's email/password user, disable public
-- sign-ups, then set app_metadata.portfolio_role = "owner" for that user.

create or replace function public.save_portfolio_snapshot(
  p_expected_updated_at timestamptz,
  p_about jsonb,
  p_experience jsonb,
  p_collections jsonb,
  p_photos jsonb,
  p_designs jsonb
)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_current_updated_at timestamptz;
  v_next_updated_at timestamptz := pg_catalog.clock_timestamp();
begin
  if not coalesce(public.is_portfolio_owner(), false) then
    raise exception 'Portfolio owner access is required.' using errcode = '42501';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('ajinot-portfolio-snapshot'), 31);
  select settings.updated_at into v_current_updated_at
    from public.profile_settings as settings where settings.id = 'owner' for update;
  if p_expected_updated_at is distinct from v_current_updated_at then
    raise exception 'Portfolio changed in another session. Reload before saving again.' using errcode = '40001';
  end if;

  insert into public.profile_settings (id, profile, portfolio_initialized, updated_at)
  values ('owner', coalesce(p_about, '{}'::jsonb), true, v_next_updated_at)
  on conflict (id) do update set profile = excluded.profile, portfolio_initialized = true, updated_at = excluded.updated_at;

  insert into public.photography_collections (id, collection_index, title, subtitle, description, date, location, cover_photo_id, published, sort_order, updated_at)
  select row_data.id, row_data.collection_index, row_data.title, row_data.subtitle, row_data.description, row_data.date, row_data.location, row_data.cover_photo_id, row_data.published, row_data.sort_order, v_next_updated_at
  from pg_catalog.jsonb_to_recordset(coalesce(p_collections, '[]'::jsonb)) as row_data(
    id text, collection_index text, title text, subtitle text, description text, date text, location text,
    cover_photo_id text, published boolean, sort_order integer
  )
  on conflict (id) do update set collection_index = excluded.collection_index, title = excluded.title, subtitle = excluded.subtitle,
    description = excluded.description, date = excluded.date, location = excluded.location, cover_photo_id = excluded.cover_photo_id,
    published = excluded.published, sort_order = excluded.sort_order, updated_at = excluded.updated_at;

  insert into public.experience_items (id, title, organization, category, start_date, end_date, summary, highlights, tools, published, sort_order, updated_at)
  select row_data.id, row_data.title, row_data.organization, row_data.category, row_data.start_date, row_data.end_date, row_data.summary,
    coalesce(row_data.highlights, '{}'::text[]), coalesce(row_data.tools, '{}'::text[]), coalesce(row_data.published, true), row_data.sort_order, v_next_updated_at
  from pg_catalog.jsonb_to_recordset(coalesce(p_experience, '[]'::jsonb)) as row_data(
    id text, title text, organization text, category text, start_date text, end_date text, summary text,
    highlights text[], tools text[], published boolean, sort_order integer
  )
  on conflict (id) do update set title = excluded.title, organization = excluded.organization, category = excluded.category,
    start_date = excluded.start_date, end_date = excluded.end_date, summary = excluded.summary, highlights = excluded.highlights,
    tools = excluded.tools, published = excluded.published, sort_order = excluded.sort_order, updated_at = excluded.updated_at;

  insert into public.design_works (id, title, category, year, description, tools, images, published, sort_order, updated_at)
  select row_data.id, row_data.title, row_data.category, row_data.year, row_data.description,
    coalesce(row_data.tools, '{}'::text[]), coalesce(row_data.images, '{}'::text[]), coalesce(row_data.published, true), row_data.sort_order, v_next_updated_at
  from pg_catalog.jsonb_to_recordset(coalesce(p_designs, '[]'::jsonb)) as row_data(
    id text, title text, category text, year text, description text, tools text[], images text[], published boolean, sort_order integer
  )
  on conflict (id) do update set title = excluded.title, category = excluded.category, year = excluded.year, description = excluded.description,
    tools = excluded.tools, images = excluded.images, published = excluded.published, sort_order = excluded.sort_order, updated_at = excluded.updated_at;

  insert into public.photography_photos (id, collection_id, src, alt, caption, camera, lens, settings, published, sort_order, updated_at)
  select row_data.id, row_data.collection_id, row_data.src, row_data.alt, row_data.caption, row_data.camera, row_data.lens,
    row_data.settings, coalesce(row_data.published, true), row_data.sort_order, v_next_updated_at
  from pg_catalog.jsonb_to_recordset(coalesce(p_photos, '[]'::jsonb)) as row_data(
    id text, collection_id text, src text, alt text, caption text, camera text, lens text, settings text, published boolean, sort_order integer
  )
  on conflict (id) do update set collection_id = excluded.collection_id, src = excluded.src, alt = excluded.alt, caption = excluded.caption,
    camera = excluded.camera, lens = excluded.lens, settings = excluded.settings, published = excluded.published,
    sort_order = excluded.sort_order, updated_at = excluded.updated_at;

  delete from public.experience_items as current_row where not exists (
    select 1 from pg_catalog.jsonb_array_elements(coalesce(p_experience, '[]'::jsonb)) as item where item ->> 'id' = current_row.id
  );
  delete from public.photography_photos as current_row where not exists (
    select 1 from pg_catalog.jsonb_array_elements(coalesce(p_photos, '[]'::jsonb)) as item where item ->> 'id' = current_row.id
  );
  delete from public.design_works as current_row where not exists (
    select 1 from pg_catalog.jsonb_array_elements(coalesce(p_designs, '[]'::jsonb)) as item where item ->> 'id' = current_row.id
  );
  delete from public.photography_collections as current_row where not exists (
    select 1 from pg_catalog.jsonb_array_elements(coalesce(p_collections, '[]'::jsonb)) as item where item ->> 'id' = current_row.id
  );

  return v_next_updated_at;
end;
$function$;

revoke all on function public.save_portfolio_snapshot(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.save_portfolio_snapshot(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb) to authenticated;
