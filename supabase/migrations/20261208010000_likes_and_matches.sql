-- 담백: 좋아요와 매칭
-- 앞의 두 파일을 먼저 적용한 뒤 SQL Editor 에서 Run.
-- 헌장 2번: 좋아요, 나를 좋아한 사람 보기, 매칭은 모두 무료. 슈퍼 좋아요 같은 건 없음.

-- ---------------------------------------------------------------
-- 1. 좋아요
-- ---------------------------------------------------------------
create table public.likes (
  from_id uuid not null references public.profiles (id) on delete cascade,
  to_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (from_id, to_id),
  check (from_id <> to_id)
);

create index likes_to_id_idx on public.likes (to_id);

alter table public.likes enable row level security;

-- 가입을 마친 활동 중인 사람인지 (프로필은 본인 것만 보이므로 서버 권한으로 확인)
create function public.is_active_member(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p
                 where p.id = uid and p.onboarded_at is not null and p.status = 'active');
$$;

revoke execute on function public.is_active_member(uuid) from public, anon;
grant execute on function public.is_active_member(uuid) to authenticated;

-- 내가 보낸 좋아요만 직접 볼 수 있음. 나를 좋아한 사람은 아래 함수로(필요한 칸만) 봄.
create policy "보낸 좋아요 보기" on public.likes
  for select to authenticated using ((select auth.uid()) = from_id);

-- 좋아요는 가입을 마친 활동 중인 사람에게만, 나도 가입을 마쳐야 보낼 수 있음
create policy "좋아요 보내기" on public.likes
  for insert to authenticated
  with check (
    (select auth.uid()) = from_id
    and public.is_active_member(from_id)
    and public.is_active_member(to_id)
  );

-- 매칭 전에는 좋아요 취소 가능
create policy "좋아요 취소" on public.likes
  for delete to authenticated using ((select auth.uid()) = from_id);

-- 하루 좋아요 상한 (스팸·스캠 계정 방지, 돈으로 늘릴 수 없음)
create function public.limit_daily_likes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.likes l
      where l.from_id = new.from_id
        and l.created_at >= (public.seoul_today()::timestamp at time zone 'Asia/Seoul')) >= 20 then
    raise exception '오늘 보낼 수 있는 좋아요를 다 썼어요 (하루 20개)';
  end if;
  return new;
end;
$$;

create trigger likes_daily_limit
  before insert on public.likes
  for each row execute function public.limit_daily_likes();

-- ---------------------------------------------------------------
-- 2. 매칭: 서로 좋아요면 자동으로 생김
-- ---------------------------------------------------------------
create table public.matches (
  user_a uuid not null references public.profiles (id) on delete cascade,
  user_b uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_a, user_b),
  check (user_a < user_b)   -- 같은 둘이 두 번 생기지 않게 작은 id를 앞에
);

alter table public.matches enable row level security;

create policy "내 매칭 보기" on public.matches
  for select to authenticated
  using ((select auth.uid()) in (user_a, user_b));
-- 매칭은 아래 트리거만 만들고, 앱이 직접 만들거나 지우지 못함

create function public.create_match_on_mutual_like()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.likes l where l.from_id = new.to_id and l.to_id = new.from_id) then
    insert into public.matches (user_a, user_b)
    values (least(new.from_id, new.to_id), greatest(new.from_id, new.to_id))
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger likes_create_match
  after insert on public.likes
  for each row execute function public.create_match_on_mutual_like();

-- 매칭된 뒤에는 좋아요를 취소해도 매칭이 남음 (매칭 해제는 다음 단계에서 '대화 종료'로)

-- ---------------------------------------------------------------
-- 3. 카드에 보여 줄 칸만 꺼내는 함수들 (사진·생년 전체·인증 정보 없음)
-- ---------------------------------------------------------------

-- 나를 좋아한 사람 (아직 매칭 안 된 사람만, 최근 순). 무료.
create function public.get_people_who_liked_me()
returns table (
  id uuid, nickname text, age integer, bio text, mbti text,
  interests text[], region_id text, liked_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.nickname,
         case when p.birth_year is null then null
              else extract(year from public.seoul_today())::integer - p.birth_year + 1 end,
         p.bio, p.mbti, p.interests, p.region_id, l.created_at
  from public.likes l
  join public.profiles p on p.id = l.from_id
  where l.to_id = auth.uid()
    and p.status = 'active'
    and not exists (select 1 from public.matches m
                    where m.user_a = least(l.from_id, l.to_id) and m.user_b = greatest(l.from_id, l.to_id))
  order by l.created_at desc;
$$;

-- 내 매칭 목록 (최근 순)
create function public.get_my_matches()
returns table (
  id uuid, nickname text, age integer, bio text, mbti text,
  interests text[], region_id text, matched_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.nickname,
         case when p.birth_year is null then null
              else extract(year from public.seoul_today())::integer - p.birth_year + 1 end,
         p.bio, p.mbti, p.interests, p.region_id, m.created_at
  from public.matches m
  join public.profiles p
    on p.id = case when m.user_a = auth.uid() then m.user_b else m.user_a end
  where auth.uid() in (m.user_a, m.user_b)
    and p.status = 'active'
  order by m.created_at desc;
$$;

revoke execute on function public.get_people_who_liked_me() from public, anon;
revoke execute on function public.get_my_matches() from public, anon;
grant execute on function public.get_people_who_liked_me() to authenticated;
grant execute on function public.get_my_matches() to authenticated;
