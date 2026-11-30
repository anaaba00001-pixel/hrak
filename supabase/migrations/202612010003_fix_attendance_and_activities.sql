-- Assign the seeded event to the earliest existing account when possible.
update public.events
set organizer_id = (select id from auth.users order by created_at asc limit 1)
where organizer_id is null and title = 'مشي وادي حنيفة المجتمعي'
  and exists (select 1 from auth.users);

-- Keep the seeded event inside its challenge window.
update public.events e
set starts_at = c.starts_at + interval '3 days'
from public.challenges c
where e.title = 'مشي وادي حنيفة المجتمعي'
  and c.metric = 'event_attendance'
  and c.published = true
  and c.starts_at = (select max(starts_at) from public.challenges where metric = 'event_attendance' and published = true);

-- Organizers need SELECT visibility before an UPDATE can target registrations.
create policy "Organizers read event registrations"
on public.event_registrations for select to authenticated
using (exists (
  select 1 from public.events e
  where e.id = event_id and e.organizer_id = auth.uid()
));

-- A safe fallback for projects where no account existed while the migration ran.
create or replace function public.claim_event_organizer(target_event_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update events set organizer_id = auth.uid()
  where id = target_event_id and organizer_id is null and status = 'published';
  return found;
end; $$;
revoke all on function public.claim_event_organizer(uuid) from public;
grant execute on function public.claim_event_organizer(uuid) to authenticated;

drop trigger if exists award_attendance_challenge on public.event_registrations;

create or replace function public.stamp_event_attendance()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'attended' and old.status is distinct from 'attended' then
    -- The event time is the conservative attendance time, so late organizer confirmation stays eligible.
    new.attended_at := coalesce(new.attended_at, (select starts_at from events where id = new.event_id));
  end if;
  return new;
end; $$;

create trigger stamp_event_attendance
before update of status on public.event_registrations
for each row execute function public.stamp_event_attendance();

create or replace function public.recalculate_attendance_challenge()
returns trigger language plpgsql security definer set search_path = public as $$
declare challenge_row challenges%rowtype; confirmed_count numeric;
begin
  if new.status <> 'attended' or old.status = 'attended' then return new; end if;

  for challenge_row in
    select * from challenges where published and metric = 'event_attendance'
  loop
    select count(distinct er.event_id) into confirmed_count
    from event_registrations er
    join events e on e.id = er.event_id
    where er.user_id = new.user_id
      and er.status = 'attended'
      and (
        e.starts_at between challenge_row.starts_at and challenge_row.ends_at
        or er.attended_at between challenge_row.starts_at and challenge_row.ends_at
      );

    if confirmed_count > 0 then
      insert into challenge_entries(challenge_id, user_id, progress, completed_at)
      values (
        challenge_row.id, new.user_id, confirmed_count,
        case when confirmed_count >= challenge_row.goal then now() else null end
      )
      on conflict (challenge_id, user_id) do update
      set progress = excluded.progress,
          completed_at = case
            when excluded.progress >= challenge_row.goal then coalesce(challenge_entries.completed_at, now())
            else null
          end;
    end if;

    if confirmed_count >= challenge_row.goal then
      insert into points_ledger(user_id, amount, reason, challenge_id, event_id)
      values (new.user_id, challenge_row.points, 'إكمال تحدي حضور الفعاليات', challenge_row.id, new.event_id)
      on conflict (user_id, challenge_id) do nothing;
    end if;
  end loop;
  return new;
end; $$;

create trigger award_attendance_challenge
after update of status on public.event_registrations
for each row execute function public.recalculate_attendance_challenge();

-- Repair premature completions/points created by the previous trigger.
with actual as (
  select c.id challenge_id, ce.user_id, c.goal,
    count(distinct e.id)::numeric confirmed_count
  from challenges c
  join challenge_entries ce on ce.challenge_id = c.id
  left join event_registrations er on er.user_id = ce.user_id and er.status = 'attended'
  left join events e on e.id = er.event_id and (
    e.starts_at between c.starts_at and c.ends_at
    or er.attended_at between c.starts_at and c.ends_at
  )
  where c.metric = 'event_attendance'
  group by c.id, ce.user_id, c.goal
)
update challenge_entries ce
set progress = actual.confirmed_count,
    completed_at = case when actual.confirmed_count >= actual.goal then ce.completed_at else null end
from actual where ce.challenge_id = actual.challenge_id and ce.user_id = actual.user_id;

delete from points_ledger pl
using challenges c, challenge_entries ce
where pl.challenge_id = c.id and ce.challenge_id = c.id and ce.user_id = pl.user_id
  and c.metric = 'event_attendance' and ce.progress < c.goal;

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trail_id uuid references public.trails(id) on delete set null,
  sport text not null check (sport in ('walking', 'running', 'cycling')),
  duration_seconds integer not null check (duration_seconds > 0),
  distance_km numeric(8,3) not null default 0 check (distance_km >= 0),
  elevation_gain_m integer not null default 0 check (elevation_gain_m >= 0),
  verification_method text not null default 'manual' check (verification_method in ('manual', 'gps', 'organizer')),
  client_session_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, client_session_id)
);

alter table public.activities enable row level security;
create policy "Users read own activities" on public.activities for select to authenticated using (user_id = auth.uid());
create policy "Users save own activities" on public.activities for insert to authenticated with check (user_id = auth.uid());
