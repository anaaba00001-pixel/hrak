create extension if not exists pgcrypto;

create type public.trail_difficulty as enum ('Easy', 'Moderate', 'Hard');
create type public.trail_status as enum ('draft', 'published', 'archived');

create table public.trails (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug)),
  name text not null,
  city text not null,
  activities text[] not null default array['walking']::text[],
  difficulty public.trail_difficulty not null,
  distance_km numeric(7,2) not null check (distance_km > 0),
  duration_minutes integer not null check (duration_minutes > 0),
  elevation_gain_m integer not null default 0 check (elevation_gain_m >= 0),
  route_type text not null default 'Loop',
  description text not null default '',
  latitude numeric(9,6),
  longitude numeric(9,6),
  rating numeric(2,1) not null default 0 check (rating between 0 and 5),
  status public.trail_status not null default 'draft',
  verification_source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.trails enable row level security;

create policy "Published trails are publicly readable"
on public.trails for select
using (status = 'published');

insert into public.trails (
  slug, name, city, activities, difficulty, distance_km,
  duration_minutes, elevation_gain_m, route_type, description,
  rating, status, verification_source
) values (
  'wadi-hanifa-trail',
  'Wadi Hanifa Trail',
  'Riyadh',
  array['walking', 'running'],
  'Easy',
  5.2,
  75,
  45,
  'Out & Back',
  'A welcoming urban nature route through Wadi Hanifa, suitable for walking and light running.',
  4.7,
  'published',
  'TrailQuest editorial review'
);
