-- 담백: '오늘 시간 돼요' 기록과 오늘의 추천
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run.
-- 앞 파일(20261207000000_profiles.sql)을 먼저 적용해야 합니다.

-- ---------------------------------------------------------------
-- 0. 만나고 싶은 사람 (가입 때 선택, 2026-12-08 결정)
--    본인 성별은 본인인증 결과(gender)만 씀. 서로 조건이 맞을 때만 추천.
-- ---------------------------------------------------------------
alter table public.profiles
  add column interested_in text check (interested_in in ('male', 'female', 'any'));

grant update (interested_in) on public.profiles to authenticated;

-- 가입 완료 조건에 '만나고 싶은 사람' 추가
alter table public.profiles drop constraint onboarding_complete;
alter table public.profiles add constraint onboarding_complete check (
  onboarded_at is null or (
    nickname is not null
    and region_id is not null
    and cardinality(interests) >= 1
    and pledge_single
    and interested_in is not null
  )
);

-- 서울 기준 오늘 날짜
create function public.seoul_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Seoul')::date;
$$;

-- ---------------------------------------------------------------
-- 1. '오늘 시간 돼요'
--    한 사람당 한 줄. 날짜가 오늘(서울)이 아니면 꺼진 것으로 봅니다.
--    저장하는 건 시간대와 권역뿐. 자정이 지나면 아래 정리 함수가 지웁니다.
-- ---------------------------------------------------------------
create table public.daily_availability (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  day date not null default public.seoul_today(),
  time_slot text not null check (time_slot in ('lunch', 'after_work')),
  region_id text not null check (region_id in (
    'hongdae', 'mapo', 'gongdeok', 'yeouido',
    'yeongdeungpo', 'dangsan', 'gwanghwamun', 'gangnam'
  )),
  updated_at timestamptz not null default now()
);

alter table public.daily_availability enable row level security;

create policy "본인 오늘 기록 보기" on public.daily_availability
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "본인 오늘 기록 켜기" on public.daily_availability
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "본인 오늘 기록 바꾸기" on public.daily_availability
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "본인 오늘 기록 끄기" on public.daily_availability
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 날짜는 앱이 정하지 못하게: 켤 때마다 항상 서울 기준 오늘로 맞춤
create function public.availability_set_today()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.day = public.seoul_today();
  new.updated_at = now();
  return new;
end;
$$;

create trigger daily_availability_today
  before insert or update on public.daily_availability
  for each row execute function public.availability_set_today();

-- 지난 날짜 기록 지우기. Supabase > Database > Cron 에서 매일 00:05(서울) 실행하도록 등록:
--   select cron.schedule('dambaek-clear-availability', '5 15 * * *', 'select public.clear_expired_availability()');
--   (크론 시간은 UTC 기준이라 15:05 UTC = 00:05 KST)
create function public.clear_expired_availability()
returns integer
language sql
security definer
set search_path = ''
as $$
  with gone as (
    delete from public.daily_availability where day < public.seoul_today() returning 1
  )
  select count(*)::integer from gone;
$$;

revoke execute on function public.clear_expired_availability() from public, anon, authenticated;

-- ---------------------------------------------------------------
-- 2. 오늘의 추천
--    다른 사람 프로필은 이 함수로만, 필요한 칸만 보여 줍니다(사진·실명·생년 전체 없음).
--    순서(헌장 5번, 공개 기준):
--      ① 둘 다 오늘 시간 돼요 + 같은 권역·시간대
--      ② 둘 다 오늘 시간 돼요
--      ③ 겹치는 관심사 수
--      ④ 같은 생활 권역
--      ⑤ 최근 접속
--    외모 점수·인기 등급 없음. 돈으로 순서를 바꿀 수 없음.
-- ---------------------------------------------------------------
create function public.get_today_recommendations(max_count integer default 10)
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

revoke execute on function public.get_today_recommendations(integer) from public, anon;
grant execute on function public.get_today_recommendations(integer) to authenticated;
