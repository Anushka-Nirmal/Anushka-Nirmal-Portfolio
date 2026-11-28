-- ============================================================
-- Anushka Nirmal Portfolio — Supabase Schema
-- Run this entire file in the Supabase SQL Editor (one shot).
-- ============================================================

-- 0. Extensions
create extension if not exists "pgcrypto";

-- ============================================================
-- 1. Tables
-- ============================================================

-- 1a. Contact messages
create table if not exists contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 200),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject     text not null default 'Portfolio message' check (char_length(subject) between 1 and 300),
  message     text not null check (char_length(message) between 10 and 5000),
  status      text not null default 'new' check (status in ('new','read','replied')),
  ip_address  text,
  created_at  timestamptz not null default now()
);

-- 1b. Projects
create table if not exists projects (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 1 and 200),
  category      text not null default '' check (char_length(category) <= 100),
  blurb         text not null default '' check (char_length(blurb) <= 500),
  description   text not null default '' check (char_length(description) <= 5000),
  features      text[] not null default '{}',
  technologies  text[] not null default '{}',
  github_url    text default '' check (char_length(github_url) <= 500),
  live_demo_url text default '' check (char_length(live_demo_url) <= 500),
  image_url     text default '' check (char_length(image_url) <= 500),
  featured      boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 1c. Portfolio info (tagline, about chapters, education, etc.)
create table if not exists portfolio_info (
  id          uuid primary key default gen_random_uuid(),
  section     text not null unique check (char_length(section) between 1 and 100),
  title       text not null default '' check (char_length(title) <= 300),
  description text not null default '' check (char_length(description) <= 10000),
  updated_at  timestamptz not null default now()
);

-- 1d. Admin users (linked to auth.users)
create table if not exists admin_users (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text not null unique,
  created_at timestamptz not null default now()
);

-- 1e. Rate limit tracking
create table if not exists rate_limits (
  id         uuid primary key default gen_random_uuid(),
  ip_address text not null,
  endpoint   text not null default '/api/contact',
  created_at timestamptz not null default now()
);

-- ============================================================
-- 2. Indexes
-- ============================================================

create index if not exists idx_contact_messages_status     on contact_messages (status);
create index if not exists idx_contact_messages_created_at on contact_messages (created_at desc);
create index if not exists idx_projects_sort_order         on projects (sort_order asc);
create index if not exists idx_projects_featured           on projects (featured) where featured = true;
create index if not exists idx_portfolio_info_section      on portfolio_info (section);
create index if not exists idx_rate_limits_ip_created      on rate_limits (ip_address, created_at desc);
create index if not exists idx_admin_users_email           on admin_users (email);

-- ============================================================
-- 3. updated_at trigger
-- ============================================================

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_projects_updated_at
  before update on projects
  for each row execute function set_updated_at();

create trigger trg_portfolio_info_updated_at
  before update on portfolio_info
  for each row execute function set_updated_at();

-- ============================================================
-- 4. is_admin() helper used by RLS policies
-- ============================================================

create or replace function is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from admin_users where id = auth.uid()
  );
end;
$$ language plpgsql security definer;

-- ============================================================
-- 5. Row Level Security
-- ============================================================

-- Enable RLS on all tables
alter table contact_messages enable row level security;
alter table projects         enable row level security;
alter table portfolio_info   enable row level security;
alter table admin_users      enable row level security;
alter table rate_limits      enable row level security;

-- Projects: public read, admin write
create policy "projects_public_read"
  on projects for select
  using (true);

create policy "projects_admin_insert"
  on projects for insert
  with check (is_admin());

create policy "projects_admin_update"
  on projects for update
  using (is_admin());

create policy "projects_admin_delete"
  on projects for delete
  using (is_admin());

-- Portfolio info: public read, admin write
create policy "portfolio_info_public_read"
  on portfolio_info for select
  using (true);

create policy "portfolio_info_admin_insert"
  on portfolio_info for insert
  with check (is_admin());

create policy "portfolio_info_admin_update"
  on portfolio_info for update
  using (is_admin());

create policy "portfolio_info_admin_delete"
  on portfolio_info for delete
  using (is_admin());

-- Contact messages: NO public access, admin-only read/delete
create policy "messages_admin_select"
  on contact_messages for select
  using (is_admin());

create policy "messages_admin_update"
  on contact_messages for update
  using (is_admin());

create policy "messages_admin_delete"
  on contact_messages for delete
  using (is_admin());

-- Note: contact_messages INSERT is done via the service key in
-- the serverless function, bypassing RLS entirely.

-- Admin users: admin-only read
create policy "admin_users_admin_select"
  on admin_users for select
  using (is_admin());

-- Rate limits: no public access (service key only)
create policy "rate_limits_service_only"
  on rate_limits for all
  using (false);

-- ============================================================
-- 6. Seed data — five current projects
-- ============================================================

insert into projects (title, category, blurb, description, features, technologies, github_url, featured, sort_order) values
(
  'PregAI-Rural',
  'AI / Healthcare',
  'AI-Based Rural Maternal Healthcare Platform',
  'An AI-assisted platform focused on pregnancy monitoring and improving access to maternal healthcare in rural communities.',
  array['Pregnancy risk assessment using a rule-based AI engine', 'Antenatal care (ANC) tracking', 'Patient profile and pregnancy information management', 'Role-based access for patients, ASHA workers, and doctors', 'Backend and database integration'],
  array['Python', 'Flask', 'Machine Learning', 'SQLite'],
  'https://github.com/GouriMundada/PregAI-Rural',
  true,
  1
),
(
  'SoilSathi',
  'AI / Agriculture',
  'AI-Based Agricultural Assistance Platform',
  'A farmer-friendly platform offering soil-based fertilizer recommendations, crop disease information, and real-time weather updates.',
  array['Soil-based fertilizer recommendations', 'Crop disease information and assistance', 'Real-time weather updates', 'English, Hindi, and Marathi support'],
  array['Python', 'Flask', 'Machine Learning', 'APIs'],
  'https://github.com/Anushka-Nirmal/asep',
  true,
  2
),
(
  'Bite-VIT',
  'Web / Campus',
  'Canteen Project for VIT Pune',
  'A project designed for the VIT Pune canteen, streamlining food ordering and management.',
  array['Online food ordering', 'Menu management', 'Responsive design'],
  array['React', 'Vite', 'Tailwind CSS', 'GSAP', 'Axios'],
  'https://github.com/Anushka-Nirmal/Bite-vit_new',
  true,
  3
),
(
  'Skill Spark AI',
  'AI / Career',
  'Skill-to-Internship Matching Platform',
  'A platform concept focused on matching users'' skills with internship opportunities using intelligent recommendation.',
  array['Skill-based matching', 'Internship recommendations', 'User profiles'],
  array['React', 'AI', 'Node.js'],
  'https://github.com/Anushka-Nirmal/skill-spark-ai-46',
  true,
  4
),
(
  'RiskWatch-Pune',
  'GIS / Safety',
  'GIS-Based Road Safety System',
  'A GIS-based system for road accident hotspot analysis and risk prediction in Pune city.',
  array['Accident hotspot mapping', 'Risk prediction', 'GIS visualization', 'Data-driven insights'],
  array['Python', 'GIS', 'Data Analysis', 'Folium'],
  'https://github.com/Anushka-Nirmal/RiskWatch-Pune',
  true,
  5
);

-- ============================================================
-- 7. Seed data — portfolio info
-- ============================================================

insert into portfolio_info (section, title, description) values
  ('tagline', 'Tagline', 'I''m Anushka, a B.Tech IT student at VIT Pune who likes turning a problem into something people can actually use.'),
  ('about_1', 'About Chapter 1', 'I like figuring out how things work and building something useful from what I learn. Whether it''s a data structure or a web layout, I enjoy the process of going from "I don''t know how" to "okay, it works."'),
  ('about_2', 'About Chapter 2', 'Right now I''m growing my foundations in C++ and DSA while exploring web development with React. I also keep an eye on how AI is being used to solve real-world problems.'),
  ('about_3', 'About Chapter 3', 'I''ve worked on projects in healthcare, agriculture, campus tech and road safety — each one taught me something new about writing code that actually matters to someone.'),
  ('about_4', 'About Chapter 4', 'I''m looking for opportunities to learn from real teams, build products that people use, and keep getting better one project at a time.'),
  ('education', 'Education', 'B.Tech Information Technology — VIT Pune (2023 – 2027)');

-- ============================================================
-- 8. Cleanup helper: purge rate-limit rows older than 2 hours
--    (call from a scheduled Supabase Edge Function or cron)
-- ============================================================

create or replace function cleanup_rate_limits()
returns void as $$
begin
  delete from rate_limits where created_at < now() - interval '2 hours';
end;
$$ language plpgsql security definer;

-- Done. Proceed to Phase 2.
