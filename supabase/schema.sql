-- =====================================================================
--  REX PORTFOLIO  -  Supabase database schema
--  Run this ONCE in: Supabase Dashboard -> SQL Editor -> New query -> Run
--  It is safe to run again (idempotent): it will not duplicate or wipe data.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Helpers
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- 1. profiles  (one row per auth user; the row with role = 'admin' is the
--    public owner profile shown on the website)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id                       uuid primary key references auth.users (id) on delete cascade,
  email                    text,
  role                     text not null default 'user' check (role in ('admin', 'user')),
  full_name                text not null default 'Rex',
  title                    text not null default 'Graphic Designer & Web Developer',
  avatar_url               text,
  bio                      text not null default 'I''m Rex, a Graphic Designer and Web Developer passionate about creating meaningful visual identities and modern digital experiences.',
  creative_journey         text not null default 'My creative journey began with a simple curiosity about how visuals shape the way people feel, think and decide. That curiosity grew into a craft that spans logos, posters, brand identities and websites. (Edit this text in the admin dashboard.)',
  professional_background  text not null default 'I work as a Graphic Designer and Web Developer, helping individuals and businesses look credible, memorable and modern across print and digital. (Edit this text in the admin dashboard.)',
  experience               text not null default 'Add your experience, clients and milestones here from the admin dashboard.',
  goals                    text not null default 'To keep growing as a designer and developer, and to build brands and digital products that make a real difference for the people behind them.',
  design_philosophy        text not null default 'Good design is clear, intentional and human. I believe in strong ideas, honest typography and simple layouts that let the message do the talking.',
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Admin check. SECURITY DEFINER so it can read profiles without being
-- blocked by (or recursing into) profiles' own RLS policies.
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Create a profile for every new auth user. The VERY FIRST user becomes the admin.
-- (After creating your admin account, turn OFF public sign-ups - see README.)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare
  admin_exists boolean;
begin
  select exists (select 1 from public.profiles where role = 'admin') into admin_exists;
  insert into public.profiles (id, email, role)
  values (new.id, new.email, case when admin_exists then 'user' else 'admin' end)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Back-fill: if you created your user BEFORE running this script, make sure it has a profile
-- and that the earliest user is the admin.
insert into public.profiles (id, email, role)
select u.id, u.email, 'user' from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);

update public.profiles set role = 'admin'
where id = (select id from public.profiles order by created_at asc limit 1)
  and not exists (select 1 from public.profiles where role = 'admin');

-- ---------------------------------------------------------------------
-- 2. project_categories
-- ---------------------------------------------------------------------
create table if not exists public.project_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique check (char_length(name) between 1 and 80),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. projects  (portfolio items)
-- ---------------------------------------------------------------------
create table if not exists public.projects (
  id              uuid primary key default gen_random_uuid(),
  title           text not null check (char_length(title) between 1 and 160),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description     text not null default '',
  category_id      uuid references public.project_categories (id) on delete set null,
  main_image_url  text,
  main_thumb_url  text,
  -- gallery: [{ "url": "...", "thumb": "..." }, ...]
  gallery         jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array'),
  project_date    date default current_date,
  is_featured     boolean not null default false,
  status          text not null default 'draft' check (status in ('draft', 'published')),
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists projects_status_idx   on public.projects (status);
create index if not exists projects_category_idx on public.projects (category_id);
create index if not exists projects_order_idx    on public.projects (sort_order);

-- ---------------------------------------------------------------------
-- 4. services
-- ---------------------------------------------------------------------
create table if not exists public.services (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 120),
  description  text not null default '',
  icon         text not null default 'Sparkles',   -- a lucide icon name
  sort_order   integer not null default 0,
  is_visible   boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 5. skills
-- ---------------------------------------------------------------------
create table if not exists public.skills (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 1 and 80),
  proficiency  integer not null default 80 check (proficiency between 0 and 100),
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 6. contact_messages  (public can INSERT only; only admin can read)
-- ---------------------------------------------------------------------
create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 120),
  email       text not null check (char_length(email) between 5 and 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject     text not null default '' check (char_length(subject) <= 200),
  message     text not null check (char_length(message) between 1 and 5000),
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);

-- ---------------------------------------------------------------------
-- 7. website_settings  (exactly ONE row, id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.website_settings (
  id                 integer primary key default 1 check (id = 1),
  site_title         text not null default 'REX | Graphic Designer & Web Developer',
  site_description   text not null default 'REX is a Graphic Designer and Web Developer creating meaningful visual identities, brand design and modern digital experiences.',
  hero_badge         text not null default 'Graphic Designer & Web Developer',
  hero_headline      text not null default 'Turning Creative Ideas Into Powerful Visual Experiences.',
  hero_highlight     text not null default 'Powerful Visual Experiences.',
  hero_subtext       text not null default 'I''m Rex, a Graphic Designer and Web Developer passionate about creating meaningful visual identities and modern digital experiences.',
  contact_email      text not null default '',
  contact_phone      text not null default '',
  whatsapp_number    text not null default '',      -- digits with country code, e.g. 2348012345678
  location           text not null default '',
  footer_text        text not null default 'Designed & built by REX.',
  show_about         boolean not null default true,
  show_services      boolean not null default true,
  show_portfolio     boolean not null default true,
  show_skills        boolean not null default true,
  show_contact       boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 8. social_links
-- ---------------------------------------------------------------------
create table if not exists public.social_links (
  id          uuid primary key default gen_random_uuid(),
  platform    text not null unique check (platform in
                ('linkedin','instagram','facebook','twitter','github','youtube','tiktok','behance','dribbble','other')),
  label       text not null default '',
  url         text not null default '' check (url = '' or url ~* '^https?://'),
  sort_order  integer not null default 0,
  is_visible  boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['profiles','project_categories','projects','services','skills','website_settings','social_links']
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- =====================================================================
--  ROW LEVEL SECURITY
-- =====================================================================
alter table public.profiles           enable row level security;
alter table public.project_categories enable row level security;
alter table public.projects           enable row level security;
alter table public.services           enable row level security;
alter table public.skills             enable row level security;
alter table public.contact_messages   enable row level security;
alter table public.website_settings   enable row level security;
alter table public.social_links       enable row level security;

-- profiles ------------------------------------------------------------
drop policy if exists "profiles: public can read owner profile" on public.profiles;
create policy "profiles: public can read owner profile" on public.profiles
  for select to anon, authenticated using (role = 'admin');

drop policy if exists "profiles: users read own row" on public.profiles;
create policy "profiles: users read own row" on public.profiles
  for select to authenticated using (id = auth.uid());

-- Only admins may edit profiles (prevents a normal user from promoting themselves).
drop policy if exists "profiles: admin update" on public.profiles;
create policy "profiles: admin update" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- project_categories ----------------------------------------------------
drop policy if exists "categories: public read" on public.project_categories;
create policy "categories: public read" on public.project_categories
  for select to anon, authenticated using (true);
drop policy if exists "categories: admin write" on public.project_categories;
create policy "categories: admin write" on public.project_categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- projects (visitors see PUBLISHED only; admin sees everything) ------------
drop policy if exists "projects: public read published" on public.projects;
create policy "projects: public read published" on public.projects
  for select to anon, authenticated using (status = 'published');
drop policy if exists "projects: admin all" on public.projects;
create policy "projects: admin all" on public.projects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- services --------------------------------------------------------------
drop policy if exists "services: public read visible" on public.services;
create policy "services: public read visible" on public.services
  for select to anon, authenticated using (is_visible = true);
drop policy if exists "services: admin all" on public.services;
create policy "services: admin all" on public.services
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- skills ----------------------------------------------------------------
drop policy if exists "skills: public read" on public.skills;
create policy "skills: public read" on public.skills
  for select to anon, authenticated using (true);
drop policy if exists "skills: admin write" on public.skills;
create policy "skills: admin write" on public.skills
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- website_settings --------------------------------------------------------
drop policy if exists "settings: public read" on public.website_settings;
create policy "settings: public read" on public.website_settings
  for select to anon, authenticated using (true);
drop policy if exists "settings: admin write" on public.website_settings;
create policy "settings: admin write" on public.website_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- social_links ------------------------------------------------------------
drop policy if exists "social: public read visible" on public.social_links;
create policy "social: public read visible" on public.social_links
  for select to anon, authenticated using (is_visible = true);
drop policy if exists "social: admin all" on public.social_links;
create policy "social: admin all" on public.social_links
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- contact_messages: visitors may INSERT (never read); only admin can read/update/delete
drop policy if exists "messages: public can send" on public.contact_messages;
create policy "messages: public can send" on public.contact_messages
  for insert to anon, authenticated
  with check (is_read = false);
drop policy if exists "messages: admin read" on public.contact_messages;
create policy "messages: admin read" on public.contact_messages
  for select to authenticated using (public.is_admin());
drop policy if exists "messages: admin update" on public.contact_messages;
create policy "messages: admin update" on public.contact_messages
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "messages: admin delete" on public.contact_messages;
create policy "messages: admin delete" on public.contact_messages
  for delete to authenticated using (public.is_admin());

-- =====================================================================
--  STORAGE  (public bucket "portfolio" for all images)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "portfolio: public read" on storage.objects;
create policy "portfolio: public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'portfolio');

drop policy if exists "portfolio: admin upload" on storage.objects;
create policy "portfolio: admin upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio' and public.is_admin());

drop policy if exists "portfolio: admin update" on storage.objects;
create policy "portfolio: admin update" on storage.objects
  for update to authenticated using (bucket_id = 'portfolio' and public.is_admin())
  with check (bucket_id = 'portfolio' and public.is_admin());

drop policy if exists "portfolio: admin delete" on storage.objects;
create policy "portfolio: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio' and public.is_admin());

-- =====================================================================
--  STARTER DATA  (all editable later from the admin dashboard)
-- =====================================================================
insert into public.website_settings (id) values (1) on conflict (id) do nothing;

insert into public.project_categories (name, slug, sort_order) values
  ('Flyers',                 'flyers',                 10),
  ('Logos',                  'logos',                  20),
  ('Branding',               'branding',               30),
  ('Posters',                'posters',                40),
  ('Banners',                'banners',                50),
  ('Social Media Designs',   'social-media-designs',   60),
  ('Web Design',             'web-design',             70),
  ('Other Creative Projects','other-creative-projects',80)
on conflict (slug) do nothing;

insert into public.social_links (platform, label, url, sort_order) values
  ('linkedin',  'LinkedIn',  '', 10),
  ('instagram', 'Instagram', '', 20),
  ('facebook',  'Facebook',  '', 30)
on conflict (platform) do nothing;

insert into public.services (title, description, icon, sort_order)
select * from (values
  ('Graphic Design',           'Striking visuals for print and digital that communicate your message with clarity and style.', 'PenTool',        10),
  ('Logo Design',              'Distinctive, versatile logos built to be recognised instantly and to last.',                   'Shapes',         20),
  ('Brand Identity',           'Complete identity systems: logo, colour, typography and guidelines that keep your brand consistent.', 'Fingerprint', 30),
  ('Flyer and Poster Design',  'Eye-catching flyers and posters for events, promotions and campaigns that get noticed.',        'FileImage',      40),
  ('Banner and Billboard Design','Large-format designs that stay sharp, readable and impactful from near and far.',            'PanelTop',       50),
  ('Social Media Design',      'Scroll-stopping posts, covers and campaign graphics tailored to every platform.',              'Share2',         60),
  ('Business Card Design',     'Memorable business cards that make a professional first impression.',                          'CreditCard',     70),
  ('Website Design',           'Clean, modern website designs focused on usability, storytelling and conversion.',            'LayoutTemplate', 80),
  ('Frontend Development',     'Fast, responsive and accessible interfaces built with HTML, CSS, JavaScript and React.',      'Code',           90),
  ('Creative Digital Solutions','Custom digital ideas and creative problem solving for brands that want to stand out online.', 'Sparkles',      100)
) as v(title, description, icon, sort_order)
where not exists (select 1 from public.services);

insert into public.skills (name, proficiency, sort_order)
select * from (values
  ('CorelDRAW',              90, 10),
  ('Adobe Photoshop',        85, 20),
  ('Figma',                  80, 30),
  ('Canva',                  90, 40),
  ('HTML',                   90, 50),
  ('CSS',                    85, 60),
  ('JavaScript',             75, 70),
  ('React',                  70, 80),
  ('Responsive Web Design',  85, 90)
) as v(name, proficiency, sort_order)
where not exists (select 1 from public.skills);
