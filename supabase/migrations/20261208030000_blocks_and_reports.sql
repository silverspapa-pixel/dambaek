-- 담백: 차단과 신고
-- 앞의 파일들을 먼저 적용한 뒤 SQL Editor 에서 Run.
-- 차단: 누가 먼저 했든 서로 추천·좋아요·매칭·대화에서 사라짐. 상대에게 알리지 않음.
-- 신고: 사유 + 최근 대화 50개를 증거로 보관하고, 신고하면 자동으로 차단도 됨.
--       서로 다른 3명이 30일 안에 신고하면 일단 계정을 멈춤(suspended). 운영자가 확인 후 되돌릴 수 있음.

-- ---------------------------------------------------------------
-- 1. 차단
-- ---------------------------------------------------------------
create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create index blocks_blocked_id_idx on public.blocks (blocked_id);

alter table public.blocks enable row level security;

-- 내가 한 차단만 보고, 만들고, 풀 수 있음. 누가 나를 차단했는지는 알 수 없음.
create policy "내 차단 보기" on public.blocks
  for select to authenticated using ((select auth.uid()) = blocker_id);
create policy "차단하기" on public.blocks
  for insert to authenticated with check ((select auth.uid()) = blocker_id);
create policy "차단 풀기" on public.blocks
  for delete to authenticated using ((select auth.uid()) = blocker_id);

revoke update on public.blocks from anon, authenticated;

-- 둘 사이에 어느 쪽이든 차단이 있는지
create function public.is_blocked_between(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.blocks k
                 where (k.blocker_id = a and k.blocked_id = b)
                    or (k.blocker_id = b and k.blocked_id = a));
$$;

revoke execute on function public.is_blocked_between(uuid, uuid) from public, anon;
grant execute on function public.is_blocked_between(uuid, uuid) to authenticated;

-- 차단하면 둘 사이 좋아요·매칭·대화를 지움 (차단을 풀어도 되살아나지 않음)
create function public.clear_pair_on_block()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.likes l
   where (l.from_id = new.blocker_id and l.to_id = new.blocked_id)
      or (l.from_id = new.blocked_id and l.to_id = new.blocker_id);
  -- 대화(messages)는 매칭을 지우면 같이 지워짐 (on delete cascade)
  delete from public.matches m
   where m.user_a = least(new.blocker_id, new.blocked_id)
     and m.user_b = greatest(new.blocker_id, new.blocked_id);
  return new;
end;
$$;

create trigger blocks_clear_pair
  after insert on public.blocks
  for each row execute function public.clear_pair_on_block();

-- 차단된 사이에는 좋아요를 보낼 수 없음
drop policy "좋아요 보내기" on public.likes;
create policy "좋아요 보내기" on public.likes
  for insert to authenticated
  with check (
    (select auth.uid()) = from_id
    and public.is_active_member(from_id)
    and public.is_active_member(to_id)
    and not public.is_blocked_between(from_id, to_id)
  );

-- 내 차단 목록 (닉네임만)
create function public.get_my_blocks()
returns table (id uuid, nickname text, blocked_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.nickname, k.created_at
  from public.blocks k
  join public.profiles p on p.id = k.blocked_id
  where k.blocker_id = auth.uid()
  order by k.created_at desc;
$$;

revoke execute on function public.get_my_blocks() from public, anon;
grant execute on function public.get_my_blocks() to authenticated;

-- ---------------------------------------------------------------
-- 2. 신고
-- ---------------------------------------------------------------
create table public.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null
    check (reason in ('scam', 'harassment', 'fake', 'spam', 'minor', 'other')),
  detail text check (detail is null or char_length(detail) <= 500),
  evidence jsonb not null default '[]'::jsonb,   -- 신고 순간의 최근 대화 (상대가 지워도 남음)
  status text not null default 'open'
    check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  check (reporter_id <> target_id)
);

create index reports_target_idx on public.reports (target_id, created_at);

alter table public.reports enable row level security;

-- 앱은 신고 표를 직접 읽거나 쓰지 않고 report_user 함수만 씀. 운영자는 대시보드에서 확인.
revoke all on public.reports from anon, authenticated;

create function public.report_user(target uuid, reason text, detail text default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  snap jsonb;
  reporters integer;
begin
  if me is null or not public.is_active_member(me) then
    raise exception '가입을 마친 뒤에 신고할 수 있어요';
  end if;
  if target is null or target = me or not exists (select 1 from public.profiles p where p.id = target) then
    raise exception '신고할 사람을 찾을 수 없어요';
  end if;
  if (select count(*) from public.reports r
      where r.reporter_id = me and r.created_at > now() - interval '1 day') >= 10 then
    raise exception '오늘은 신고를 더 할 수 없어요. 급한 일이면 고객센터로 알려 주세요';
  end if;

  select coalesce(jsonb_agg(x order by x.created_at), '[]'::jsonb) into snap
  from (select msg.sender_id, msg.body, msg.flagged, msg.created_at
        from public.messages msg
        where msg.user_a = least(me, target) and msg.user_b = greatest(me, target)
        order by msg.created_at desc
        limit 50) x;

  insert into public.reports (reporter_id, target_id, reason, detail, evidence)
  values (me, target, reason, nullif(btrim(detail), ''), snap);

  -- 신고하면 차단도 같이 (대화·매칭은 차단 트리거가 정리, 증거는 위에 보관됨)
  insert into public.blocks (blocker_id, blocked_id) values (me, target)
  on conflict do nothing;

  -- 서로 다른 3명이 30일 안에 신고하면 일단 멈춤
  select count(distinct r.reporter_id) into reporters
  from public.reports r
  where r.target_id = target and r.created_at > now() - interval '30 days';
  if reporters >= 3 then
    update public.profiles set status = 'suspended' where id = target and status = 'active';
  end if;
end;
$$;

revoke execute on function public.report_user(uuid, text, text) from public, anon;
grant execute on function public.report_user(uuid, text, text) to authenticated;

-- ---------------------------------------------------------------
-- 3. 오늘의 추천에서 차단한/차단당한 사람 빼기 (나머지는 그대로)
-- ---------------------------------------------------------------
create or replace function public.get_today_recommendations(max_count integer default 10)
returns table (
  id uuid,
  nickname text,
  age integer,
  bio text,
  mbti text,
  interests text[],
  region_id text,
  available_today boolean,
  today_time_slot text,
  today_region_id text,
  shared_interests text[],
  reasons text[]
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me public.profiles;
  my_today public.daily_availability;
  today date := public.seoul_today();
  this_year integer := extract(year from public.seoul_today())::integer;
begin
  select * into me from public.profiles p where p.id = auth.uid();
  if me.id is null or me.onboarded_at is null or me.status <> 'active' then
    return;
  end if;

  select * into my_today from public.daily_availability a
    where a.user_id = me.id and a.day = today;

  return query
  with candidates as (
    select
      p.*,
      a.time_slot as t_slot,
      a.region_id as t_region,
      (a.user_id is not null) as is_available,
      array(select unnest(p.interests) intersect select unnest(me.interests)) as shared
    from public.profiles p
    left join public.daily_availability a on a.user_id = p.id and a.day = today
    where p.id <> me.id
      and p.onboarded_at is not null
      and p.status = 'active'
      -- 서로 만나고 싶은 사람인지 (성별은 본인인증 값. 인증 전이라 비어 있으면 거르지 않음)
      and (me.interested_in = 'any' or p.gender is null or p.gender = me.interested_in)
      and (p.interested_in = 'any' or me.gender is null or me.gender = p.interested_in)
      -- 나이: 둘 다 알 때만 ±5세 (본인인증 붙기 전엔 비어 있음)
      and (me.birth_year is null or p.birth_year is null
           or abs(me.birth_year - p.birth_year) <= 5)
      -- 차단: 누가 먼저 했든 서로 안 보임
      and not public.is_blocked_between(me.id, p.id)
  ),
  scored as (
    select c.*,
      (my_today.user_id is not null and c.is_available
        and c.t_region = my_today.region_id and c.t_slot = my_today.time_slot) as same_plan
    from candidates c
  )
  select
    s.id,
    s.nickname,
    case when s.birth_year is null then null else this_year - s.birth_year + 1 end,
    s.bio,
    s.mbti,
    s.interests,
    s.region_id,
    s.is_available,
    s.t_slot,
    s.t_region,
    s.shared,
    array_remove(array[
      case when s.same_plan then '오늘 같은 시간·같은 동네'
           when s.is_available then '오늘 시간 돼요' end,
      case when cardinality(s.shared) > 0
           then '관심사 ' || array_to_string(s.shared, ', ') || ' 겹침' end,
      case when s.region_id = me.region_id then '같은 생활 권역' end
    ], null)
  from scored s
  order by
    s.same_plan desc,
    (my_today.user_id is not null and s.is_available) desc,
    cardinality(s.shared) desc,
    (s.region_id = me.region_id) desc,
    s.updated_at desc
  limit least(greatest(max_count, 1), 10);   -- 하루 최대 10명 (헌장 7번)
end;
$$;
