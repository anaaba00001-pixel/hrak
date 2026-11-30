alter table public.events add column if not exists sport text not null default 'walking'
  check (sport in ('walking', 'running', 'cycling', 'hiking'));
alter table public.events add column if not exists meeting_point text not null default '';
alter table public.events add column if not exists difficulty text not null default 'مبتدئ';
alter table public.events add column if not exists instructions text not null default '';

update public.events set
  sport = 'walking', meeting_point = 'مدخل ممشى وادي حنيفة الرئيسي', difficulty = 'مبتدئ',
  instructions = 'احضر قبل الموعد بـ15 دقيقة، والبس حذاءً مناسبًا، وأحضر ماءك.'
where title = 'مشي وادي حنيفة المجتمعي';

create table if not exists public.organizer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  approved_at timestamptz not null default now()
);
alter table public.organizer_profiles enable row level security;
create policy "Users read own organizer permission" on public.organizer_profiles
for select to authenticated using (user_id = auth.uid());

insert into public.organizer_profiles(user_id)
select distinct organizer_id from public.events where organizer_id is not null
on conflict do nothing;

create policy "Approved organizers create events" on public.events
for insert to authenticated
with check (organizer_id = auth.uid() and exists (
  select 1 from public.organizer_profiles p where p.user_id = auth.uid()
));

create or replace function public.claim_event_organizer(target_event_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare invite_id uuid;
begin
  select id into invite_id from event_organizer_invites
  where event_id = target_event_id
    and lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    and claimed_at is null and expires_at > now() for update;
  if invite_id is null then return false; end if;
  update events set organizer_id = auth.uid() where id = target_event_id and organizer_id is null;
  if not found then return false; end if;
  insert into organizer_profiles(user_id) values (auth.uid()) on conflict do nothing;
  update event_organizer_invites set claimed_by = auth.uid(), claimed_at = now() where id = invite_id;
  return true;
end; $$;

-- The participant can see their own attendance and points; duplicate awards remain
-- prevented by the unique (user_id, challenge_id) constraint.
