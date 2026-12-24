-- The New Jerusalem Deliverance Ministry — Supabase setup
-- ============================================================================
-- Run this whole file in Supabase Dashboard → SQL Editor → New query.
--
-- BEFORE YOU RUN IT:
--   1. Create the first admin login in Authentication → Users → Add user
--      using israeloloruntoba3@gmail.com and your chosen admin password.
--   2. Run the file. It is safe to run again; it will not duplicate the
--      bucket, image slots or admin row.
--
-- This creates:
--   * a public Storage bucket named "site-images" (website photos/logo)
--   * public.site_images       — the named image slots used by the website
--   * public.admin_users       — accounts allowed into /dashboard + uploads
--   * public.admin_requests    — sign-up requests waiting for approval
--   * public.ministry_requests — Connect/prayer form submissions
--   * public.visit_requests    — Plan a visit sign-ups
--   * public.site_content      — dashboard-published website sections
--   * Row Level Security so only approved admins can upload/change images
--     or read/manage form submissions
--
-- Never put the service-role key in the website. The site only needs the
-- project URL and publishable (or legacy anon) key from Project Settings → API.
-- ============================================================================

begin;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_requests (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  reason text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ministry_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  email text not null check (char_length(btrim(email)) between 3 and 255),
  phone text not null default '' check (char_length(phone) <= 30),
  reason text not null check (reason in (
    'Baptism',
    'Counselling',
    'Personal prayer request',
    'Request a minister''s visitation',
    'Book an appointment',
    'Become one of the pillars',
    'Work with the ministry',
    'Emergency — need help now',
    'Suggestion',
    'Receive the Mark of Life'
  )),
  message text not null default '' check (char_length(message) <= 2000),
  source text not null default 'website' check (source in ('website', 'app')),
  status text not null default 'new' check (status in ('new', 'read', 'done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.visit_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  email text not null check (char_length(btrim(email)) between 3 and 255),
  guests integer not null default 1 check (guests between 1 and 100),
  status text not null default 'new' check (status in ('new', 'read', 'done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ministry_requests_created_at_idx
  on public.ministry_requests (created_at desc);
create index if not exists ministry_requests_status_idx
  on public.ministry_requests (status, created_at desc);
create index if not exists visit_requests_created_at_idx
  on public.visit_requests (created_at desc);
create index if not exists visit_requests_status_idx
  on public.visit_requests (status, created_at desc);

create table if not exists public.site_content (
  section_id text primary key check (char_length(section_id) between 1 and 100),
  content jsonb not null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_images (
  slot_key text primary key,
  storage_path text not null unique,
  alt_text text not null default '',
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists admin_requests_set_updated_at on public.admin_requests;
create trigger admin_requests_set_updated_at
before update on public.admin_requests
for each row execute function public.set_updated_at();

drop trigger if exists site_images_set_updated_at on public.site_images;
create trigger site_images_set_updated_at
before update on public.site_images
for each row execute function public.set_updated_at();

drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at
before update on public.site_content
for each row execute function public.set_updated_at();

drop trigger if exists ministry_requests_set_updated_at on public.ministry_requests;
create trigger ministry_requests_set_updated_at
before update on public.ministry_requests
for each row execute function public.set_updated_at();

drop trigger if exists visit_requests_set_updated_at on public.visit_requests;
create trigger visit_requests_set_updated_at
before update on public.visit_requests
for each row execute function public.set_updated_at();

-- When somebody signs up through /admin, save their request automatically.
-- Signing up does NOT make them an admin; an existing admin must accept them
-- in Dashboard → Admin requests (or you add them to admin_users by SQL).
create or replace function public.handle_new_admin_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.admin_requests (user_id, email, full_name, reason)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      ''
    ),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'admin_reason', ''),
      nullif(new.raw_user_meta_data ->> 'reason', ''),
      ''
    )
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_admin_request() from public, anon, authenticated;

drop trigger if exists nj_on_auth_user_created on auth.users;
create trigger nj_on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_admin_request();

-- Backfill requests for people who already signed up through the website
-- before this SQL was run.
insert into public.admin_requests (user_id, email, full_name, reason)
select
  id,
  coalesce(email, ''),
  coalesce(
    nullif(raw_user_meta_data ->> 'full_name', ''),
    nullif(raw_user_meta_data ->> 'name', ''),
    ''
  ),
  coalesce(
    nullif(raw_user_meta_data ->> 'admin_reason', ''),
    nullif(raw_user_meta_data ->> 'reason', ''),
    ''
  )
from auth.users
where raw_user_meta_data ? 'admin_reason'
   or raw_user_meta_data ? 'full_name'
on conflict (user_id) do nothing;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.admin_users enable row level security;
alter table public.admin_requests enable row level security;
alter table public.site_images enable row level security;
alter table public.ministry_requests enable row level security;
alter table public.visit_requests enable row level security;
alter table public.site_content enable row level security;

grant select, insert, update, delete on public.admin_users to authenticated;
grant select, insert, update, delete on public.admin_requests to authenticated;
grant select on public.site_images to anon, authenticated;
grant insert, update, delete on public.site_images to authenticated;
grant insert on public.ministry_requests to anon, authenticated;
grant select, update, delete on public.ministry_requests to authenticated;
grant insert on public.visit_requests to anon, authenticated;
grant select, update, delete on public.visit_requests to authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;

drop policy if exists "Admins can read admin users" on public.admin_users;
create policy "Admins can read admin users"
on public.admin_users
for select
to authenticated
using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "Admins can add admin users" on public.admin_users;
create policy "Admins can add admin users"
on public.admin_users
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update admin users" on public.admin_users;
create policy "Admins can update admin users"
on public.admin_users
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete admin users" on public.admin_users;
create policy "Admins can delete admin users"
on public.admin_users
for delete
to authenticated
using (public.is_admin());

drop policy if exists "Users and admins can read admin requests" on public.admin_requests;
create policy "Users and admins can read admin requests"
on public.admin_requests
for select
to authenticated
using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "Admins can update admin requests" on public.admin_requests;
create policy "Admins can update admin requests"
on public.admin_requests
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete admin requests" on public.admin_requests;
create policy "Admins can delete admin requests"
on public.admin_requests
for delete
to authenticated
using (public.is_admin());

drop policy if exists "Anyone can read site image slots" on public.site_images;
create policy "Anyone can read site image slots"
on public.site_images
for select
to anon, authenticated
using (true);

drop policy if exists "Admins can add site image slots" on public.site_images;
create policy "Admins can add site image slots"
on public.site_images
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update site image slots" on public.site_images;
create policy "Admins can update site image slots"
on public.site_images
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete site image slots" on public.site_images;
create policy "Admins can delete site image slots"
on public.site_images
for delete
to authenticated
using (public.is_admin());

drop policy if exists "Anyone can submit ministry requests" on public.ministry_requests;
create policy "Anyone can submit ministry requests"
on public.ministry_requests
for insert
to anon, authenticated
with check (
  status = 'new'
  and char_length(btrim(name)) between 1 and 100
  and char_length(btrim(email)) between 3 and 255
  and char_length(phone) <= 30
  and char_length(message) <= 2000
  and source in ('website', 'app')
);

drop policy if exists "Admins can read ministry requests" on public.ministry_requests;
create policy "Admins can read ministry requests"
on public.ministry_requests
for select
to authenticated
using (public.is_admin());

drop policy if exists "Admins can update ministry requests" on public.ministry_requests;
create policy "Admins can update ministry requests"
on public.ministry_requests
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete ministry requests" on public.ministry_requests;
create policy "Admins can delete ministry requests"
on public.ministry_requests
for delete
to authenticated
using (public.is_admin());

drop policy if exists "Anyone can submit visit requests" on public.visit_requests;
create policy "Anyone can submit visit requests"
on public.visit_requests
for insert
to anon, authenticated
with check (
  status = 'new'
  and char_length(btrim(name)) between 1 and 100
  and char_length(btrim(email)) between 3 and 255
  and guests between 1 and 100
);

drop policy if exists "Admins can read visit requests" on public.visit_requests;
create policy "Admins can read visit requests"
on public.visit_requests
for select
to authenticated
using (public.is_admin());

drop policy if exists "Admins can update visit requests" on public.visit_requests;
create policy "Admins can update visit requests"
on public.visit_requests
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete visit requests" on public.visit_requests;
create policy "Admins can delete visit requests"
on public.visit_requests
for delete
to authenticated
using (public.is_admin());

drop policy if exists "Anyone can read published site content" on public.site_content;
create policy "Anyone can read published site content"
on public.site_content
for select
to anon, authenticated
using (true);

drop policy if exists "Admins can publish site content" on public.site_content;
create policy "Admins can publish site content"
on public.site_content
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update site content" on public.site_content;
create policy "Admins can update site content"
on public.site_content
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete site content" on public.site_content;
create policy "Admins can delete site content"
on public.site_content
for delete
to authenticated
using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage bucket + policies
-- Public bucket = anyone can VIEW website images.
-- Only approved admins can upload, replace or delete them.
-- ---------------------------------------------------------------------------

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'site-images',
  'site-images',
  true,
  10485760,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/gif'
  ]
)
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Supabase already enables Row Level Security on storage.objects, and the
-- table is owned by Supabase Storage, so do not ALTER it here. Creating the
-- bucket-scoped policies below is the supported part.
drop policy if exists "Anyone can view site images" on storage.objects;
create policy "Anyone can view site images"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'site-images');

drop policy if exists "Admins can upload site images" on storage.objects;
create policy "Admins can upload site images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'site-images'
  and public.is_admin()
);

drop policy if exists "Admins can replace site images" on storage.objects;
create policy "Admins can replace site images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'site-images'
  and public.is_admin()
)
with check (
  bucket_id = 'site-images'
  and public.is_admin()
);

drop policy if exists "Admins can delete site images" on storage.objects;
create policy "Admins can delete site images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'site-images'
  and public.is_admin()
);

-- Sermon videos uploaded from the dashboard.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-videos',
  'site-videos',
  true,
  52428800,
  array['video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view site videos" on storage.objects;
create policy "Anyone can view site videos"
on storage.objects for select to anon, authenticated
using (bucket_id = 'site-videos');

drop policy if exists "Admins can upload site videos" on storage.objects;
create policy "Admins can upload site videos"
on storage.objects for insert to authenticated
with check (bucket_id = 'site-videos' and public.is_admin());

drop policy if exists "Admins can replace site videos" on storage.objects;
create policy "Admins can replace site videos"
on storage.objects for update to authenticated
using (bucket_id = 'site-videos' and public.is_admin())
with check (bucket_id = 'site-videos' and public.is_admin());

drop policy if exists "Admins can delete site videos" on storage.objects;
create policy "Admins can delete site videos"
on storage.objects for delete to authenticated
using (bucket_id = 'site-videos' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Named image slots used by the website code
-- Files are uploaded to site-images/slots/<slot-key> from the dashboard.
-- ---------------------------------------------------------------------------

insert into public.site_images (slot_key, storage_path, alt_text)
values
  ('church-logo', 'slots/church-logo', 'The New Jerusalem Deliverance Ministry logo'),
  ('hero-1', 'slots/hero-1', 'Communion service at The New Jerusalem Deliverance Ministry'),
  ('hero-2', 'slots/hero-2', 'The church baptistry at night'),
  ('hero-3', 'slots/hero-3', 'The sanctuary pavilion'),
  ('pastor', 'slots/pastor', 'Pastor portrait'),
  ('choir', 'slots/choir', 'Ministers in robes'),
  ('candle', 'slots/candle', 'A child kneeling in prayer'),
  ('youth', 'slots/youth', 'A child praising by the pool'),
  ('baptism', 'slots/baptism', 'The church baptistry'),
  ('worship', 'slots/worship', 'Pastor preaching'),
  ('study', 'slots/study', 'A minister at the pulpit'),
  ('fellowship', 'slots/fellowship', 'Church members in fellowship')
on conflict (slot_key) do update set
  storage_path = excluded.storage_path,
  alt_text = excluded.alt_text;

-- ---------------------------------------------------------------------------
-- First admin
-- This must match the login created in Authentication → Users.
-- ---------------------------------------------------------------------------

do $$
declare
  first_admin_email text := 'israeloloruntoba3@gmail.com';
  first_admin_id uuid;
begin
  select id
  into first_admin_id
  from auth.users
  where lower(email) = lower(first_admin_email)
  limit 1;

  if first_admin_id is null then
    raise notice 'Setup finished, but no Supabase Auth user exists for % yet. Create that user in Authentication → Users, then run this SQL again to make them the first admin.', first_admin_email;
    return;
  end if;

  insert into public.admin_users (user_id, email)
  values (first_admin_id, lower(first_admin_email))
  on conflict (user_id) do update set email = excluded.email;

  update public.admin_requests
  set status = 'accepted'
  where user_id = first_admin_id;
end;
$$;

commit;

-- Quick check (optional): these should show the bucket and 12 image slots.
-- select id, name, public, file_size_limit from storage.buckets where id = 'site-images';
-- select slot_key, storage_path from public.site_images order by slot_key;
-- select email, created_at from public.admin_users order by created_at;
-- select count(*) as ministry_requests from public.ministry_requests;
-- select count(*) as visit_requests from public.visit_requests;
-- select section_id, updated_at from public.site_content order by section_id;
