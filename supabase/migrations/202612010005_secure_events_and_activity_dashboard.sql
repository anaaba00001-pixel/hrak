-- Organizer assignment is invitation-only. Invitations are created by an admin
-- through the Supabase dashboard/service role, then claimed by the matching user.
create table if not exists public.event_organizer_invites (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  email text not null,
  expires_at timestamptz not null default (now() + interval '7 days'),
  claimed_by uuid references auth.users(id) on delete set null,
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (event_id, email)
);

alter table public.event_organizer_invites enable row level security;
drop policy if exists "Users create organized events" on public.events;
create policy "Users read own organizer invitations"
on public.event_organizer_invites for select to authenticated
using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- Undo the automatic oldest-account assignment made by the old seed migrations.
update public.events
set organizer_id = null
where title in (
  'مشي وادي حنيفة المجتمعي', 'مسير حافة العالم عند الغروب',
  'مخيم السودة النجمي', 'غوص البحر الأحمر في جدة', 'جولة خيل في العلا'
)
and organizer_id = (select id from auth.users order by created_at asc limit 1);

create or replace function public.claim_event_organizer(target_event_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare invite_id uuid;
begin
  select id into invite_id
  from event_organizer_invites
  where event_id = target_event_id
    and lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    and claimed_at is null and expires_at > now()
  for update;

  if invite_id is null then return false; end if;

  update events set organizer_id = auth.uid()
  where id = target_event_id and organizer_id is null;
  if not found then return false; end if;

  update event_organizer_invites
  set claimed_by = auth.uid(), claimed_at = now()
  where id = invite_id;
  return true;
end; $$;
revoke all on function public.claim_event_organizer(uuid) from public;
grant execute on function public.claim_event_organizer(uuid) to authenticated;

-- Booking cannot be created or restored after an event starts.
create or replace function public.enforce_event_registration_time()
returns trigger language plpgsql set search_path = public as $$
declare event_start timestamptz; event_status text;
begin
  select starts_at, status into event_start, event_status from events where id = new.event_id;
  if new.status = 'booked' and (event_status <> 'published' or event_start <= now()) then
    raise exception 'انتهى وقت الحجز لهذه الفعالية';
  end if;
  return new;
end; $$;

drop trigger if exists enforce_event_registration_time on public.event_registrations;
create trigger enforce_event_registration_time
before insert or update of status on public.event_registrations
for each row execute function public.enforce_event_registration_time();

-- Attendance can only be confirmed after the event has begun.
create or replace function public.stamp_event_attendance()
returns trigger language plpgsql security definer set search_path = public as $$
declare event_start timestamptz;
begin
  if new.status = 'attended' and old.status is distinct from 'attended' then
    select starts_at into event_start from events where id = new.event_id;
    if event_start > now() then
      raise exception 'لا يمكن تأكيد الحضور قبل بدء الفعالية';
    end if;
    new.attended_at := coalesce(new.attended_at, event_start);
  end if;
  return new;
end; $$;
