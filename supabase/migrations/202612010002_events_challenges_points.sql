-- Local verified trail used by the home page, directory, map and event.
update public.trails
set name = 'مسار وادي حنيفة',
    city = 'الرياض',
    activities = array['walking', 'running', 'cycling'],
    latitude = 24.658600,
    longitude = 46.713900,
    description = 'مسار محلي هادئ بمحاذاة وادي حنيفة، مناسب للمشي والجري الخفيف والدراجات.',
    verification_source = 'مراجعة فريق حَرَاك'
where slug = 'wadi-hanifa-trail';

create table public.events (
  id uuid primary key default gen_random_uuid(),
  trail_id uuid not null references public.trails(id) on delete restrict,
  organizer_id uuid references auth.users(id) on delete set null,
  title text not null,
  description text not null default '',
  starts_at timestamptz not null,
  capacity integer not null check (capacity > 0),
  registration_count integer not null default 0 check (registration_count >= 0),
  status text not null default 'published' check (status in ('draft', 'published', 'cancelled', 'completed')),
  created_at timestamptz not null default now()
);

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'booked' check (status in ('booked', 'cancelled', 'attended', 'no_show')),
  booked_at timestamptz not null default now(),
  cancelled_at timestamptz,
  attended_at timestamptz,
  unique (event_id, user_id)
);

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  metric text not null check (metric in ('event_attendance', 'activity_count', 'distance_km')),
  goal numeric not null check (goal > 0),
  points integer not null check (points > 0),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  published boolean not null default true
);

create table public.challenge_entries (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  progress numeric not null default 0,
  completed_at timestamptz,
  primary key (challenge_id, user_id)
);

create table public.points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null,
  reason text not null,
  challenge_id uuid references public.challenges(id) on delete set null,
  event_id uuid references public.events(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, challenge_id)
);

alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_entries enable row level security;
alter table public.points_ledger enable row level security;

create policy "Published events are public" on public.events for select using (status in ('published', 'completed'));
create policy "Users create organized events" on public.events for insert to authenticated with check (organizer_id = auth.uid());
create policy "Organizers update events" on public.events for update to authenticated using (organizer_id = auth.uid()) with check (organizer_id = auth.uid());
create policy "Users read own registrations" on public.event_registrations for select to authenticated using (user_id = auth.uid());
create policy "Users book themselves" on public.event_registrations for insert to authenticated with check (user_id = auth.uid() and status = 'booked');
create policy "Users change own booking" on public.event_registrations for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and status in ('booked', 'cancelled'));
create policy "Organizers manage attendance" on public.event_registrations for update to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.organizer_id = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = event_id and e.organizer_id = auth.uid()));
create policy "Published challenges are public" on public.challenges for select using (published = true);
create policy "Users read own challenge entries" on public.challenge_entries for select to authenticated using (user_id = auth.uid());
create policy "Users read own points" on public.points_ledger for select to authenticated using (user_id = auth.uid());

create or replace function public.sync_event_registration_count()
returns trigger language plpgsql security definer set search_path = public as $$
declare target_event uuid := coalesce(new.event_id, old.event_id);
begin
  update events set registration_count = (
    select count(*) from event_registrations where event_id = target_event and status = 'booked'
  ) where id = target_event;
  return coalesce(new, old);
end; $$;

create trigger sync_event_registration_count
after insert or update of status or delete on public.event_registrations
for each row execute function public.sync_event_registration_count();

create or replace function public.guard_event_capacity()
returns trigger language plpgsql security definer set search_path = public as $$
declare event_capacity integer; booked integer;
begin
  if new.status <> 'booked' or (tg_op = 'UPDATE' and old.status = 'booked') then return new; end if;
  select capacity into event_capacity from events where id = new.event_id for update;
  select count(*) into booked from event_registrations where event_id = new.event_id and status = 'booked';
  if booked >= event_capacity then raise exception 'Event capacity reached'; end if;
  return new;
end; $$;

create trigger guard_event_capacity before insert or update of status on public.event_registrations
for each row execute function public.guard_event_capacity();

create or replace function public.award_attendance_challenge()
returns trigger language plpgsql security definer set search_path = public as $$
declare challenge_row challenges%rowtype;
begin
  if new.status <> 'attended' or old.status = 'attended' then return new; end if;
  new.attended_at := coalesce(new.attended_at, now());
  for challenge_row in select * from challenges
    where published and metric = 'event_attendance' and now() between starts_at and ends_at
  loop
    insert into challenge_entries(challenge_id, user_id, progress, completed_at)
    values (challenge_row.id, new.user_id, 1, now())
    on conflict (challenge_id, user_id) do update set progress = greatest(challenge_entries.progress, 1), completed_at = coalesce(challenge_entries.completed_at, now());
    insert into points_ledger(user_id, amount, reason, challenge_id, event_id)
    values (new.user_id, challenge_row.points, 'إكمال تحدي حضور فعالية', challenge_row.id, new.event_id)
    on conflict (user_id, challenge_id) do nothing;
  end loop;
  return new;
end; $$;

create trigger award_attendance_challenge before update of status on public.event_registrations
for each row execute function public.award_attendance_challenge();

insert into public.events (trail_id, title, description, starts_at, capacity, status)
select id, 'مشي وادي حنيفة المجتمعي', 'فعالية مشي مناسبة للمبتدئين على المسار المحلي الموثّق. الحضور المؤكد يُكمل أول تحدٍّ ويمنح النقاط مرة واحدة.', now() + interval '7 days', 40, 'published'
from public.trails where slug = 'wadi-hanifa-trail'
on conflict do nothing;

insert into public.challenges (title, description, metric, goal, points, starts_at, ends_at)
values ('تحدي خطوة المجتمع', 'احضر فعالية واحدة مؤكدة هذا الأسبوع لتحصل على 100 نقطة.', 'event_attendance', 1, 100, date_trunc('week', now() at time zone 'Asia/Riyadh') at time zone 'Asia/Riyadh', (date_trunc('week', now() at time zone 'Asia/Riyadh') + interval '7 days') at time zone 'Asia/Riyadh');
