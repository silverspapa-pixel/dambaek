-- 담백: 가입·프로필 기본 표
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 하면 됩니다.
-- 원칙: 매칭과 안전에 꼭 필요한 것만 저장. 실명·전화번호·직업·학력·연봉·키·종교는 받지 않음.

-- ---------------------------------------------------------------
-- 1. 프로필
-- ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,

  -- 사용자가 직접 바꾸는 값
  nickname text check (char_length(nickname) between 2 and 12),
  bio text check (char_length(bio) <= 60),                       -- 나를 한 줄로
  mbti text check (mbti ~ '^[EI][NS][TF][JP]$'),                  -- 선택. 표시만, 필터·매칭에 안 씀
  interests text[] not null default '{}'
    check (cardinality(interests) <= 5),                          -- 요즘 관심사 (가입 완료 시 1~5개)
  region_id text check (region_id in (
    'hongdae', 'mapo', 'gongdeok', 'yeouido',
    'yeongdeungpo', 'dangsan', 'gwanghwamun', 'gangnam'
  )),
  pledge_single boolean not null default false,                   -- "결혼·연애 중 아님" 자율 서약

  -- 서버(관리자·본인인증 결과)만 바꾸는 값
  birth_year int check (birth_year between 1940 and 2010),        -- 나이 표시용. 생년월일 전체는 저장 안 함
  gender text check (gender in ('male', 'female')),
  identity_verified_at timestamptz,                               -- 휴대폰 본인인증 완료
  selfie_verified_at timestamptz,                                 -- 셀카 실물 인증 완료
  status text not null default 'active'
    check (status in ('active', 'paused', 'suspended')),

  onboarded_at timestamptz,                                       -- 가입 8단계 완료 시각
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- 가입을 마쳤다고 표시하려면 필수 항목이 다 있어야 함
  constraint onboarding_complete check (
    onboarded_at is null or (
      nickname is not null
      and region_id is not null
      and cardinality(interests) >= 1
      and pledge_single
    )
  )
);

comment on table public.profiles is '담백 프로필. 실명·전화번호는 저장하지 않음.';

-- 새 계정이 생기면 빈 프로필을 자동으로 만들기
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 수정 시각 자동 갱신
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- 보안 규칙 (RLS): 지금은 자기 프로필만 보고 고칠 수 있음.
-- 다른 사람 프로필은 나중에 '오늘의 추천' 서버 함수를 통해서만 보여 줌.
alter table public.profiles enable row level security;

create policy "본인 프로필 보기" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "본인 프로필 수정" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 앱에서는 사용자가 직접 바꾸는 칸만 수정 가능 (인증·상태 칸은 서버만)
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (nickname, bio, mbti, interests, region_id, pledge_single, onboarded_at)
  on public.profiles to authenticated;

-- ---------------------------------------------------------------
-- 2. 프로필 사진 (최대 3장)
-- ---------------------------------------------------------------
create table public.profile_photos (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null,            -- 'profile-photos' 버킷 안의 경로: {user id}/{파일명}
  position smallint not null check (position between 0 and 2),
  shows_face boolean not null default false,
  created_at timestamptz not null default now(),
  unique (profile_id, position)
);

alter table public.profile_photos enable row level security;

create policy "본인 사진 보기" on public.profile_photos
  for select to authenticated
  using ((select auth.uid()) = profile_id);

create policy "본인 사진 추가" on public.profile_photos
  for insert to authenticated
  with check (
    (select auth.uid()) = profile_id
    and storage_path like (select auth.uid())::text || '/%'
  );

create policy "본인 사진 수정" on public.profile_photos
  for update to authenticated
  using ((select auth.uid()) = profile_id)
  with check (
    (select auth.uid()) = profile_id
    and storage_path like (select auth.uid())::text || '/%'
  );

create policy "본인 사진 삭제" on public.profile_photos
  for delete to authenticated
  using ((select auth.uid()) = profile_id);

-- ---------------------------------------------------------------
-- 3. 사진 저장소 (비공개 버킷, 자기 폴더에만 올리기)
-- ---------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "본인 폴더에 사진 올리기" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "본인 사진 파일 보기" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "본인 사진 파일 지우기" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
