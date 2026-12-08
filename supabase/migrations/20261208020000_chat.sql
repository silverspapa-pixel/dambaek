-- 담백: 매칭 후 대화
-- 앞의 세 파일을 먼저 적용한 뒤 SQL Editor 에서 Run.

-- ---------------------------------------------------------------
-- 1. 메시지 (매칭된 두 사람만)
-- ---------------------------------------------------------------
create table public.messages (
  id bigint generated always as identity primary key,
  user_a uuid not null,
  user_b uuid not null,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  -- 계좌·투자·외부 메신저 유도 같은 사기 의심 문구 (헌장 8번). 서버가 표시하고, 앱은 경고를 띄움
  flagged boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (user_a, user_b) references public.matches (user_a, user_b) on delete cascade,
  check (sender_id in (user_a, user_b))
);

create index messages_pair_time_idx on public.messages (user_a, user_b, created_at);

alter table public.messages enable row level security;

create policy "내 대화 보기" on public.messages
  for select to authenticated
  using ((select auth.uid()) in (user_a, user_b));

create policy "내 대화에 보내기" on public.messages
  for insert to authenticated
  with check ((select auth.uid()) = sender_id);
-- 매칭이 있어야 하는 건 위 foreign key 가 보장. 수정·삭제는 지금은 없음.

revoke insert, update, delete on public.messages from anon, authenticated;
grant select, insert (user_a, user_b, sender_id, body) on public.messages to authenticated;

-- 사기 의심 문구 표시 (앱이 flagged 값을 정하지 못하게 서버에서 계산)
create function public.flag_suspicious_message()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.flagged := new.body ~* '(계좌|입금|송금|이체|투자|코인|비트코인|주식 ?리딩|수익 ?인증|텔레그램|telegram|카카오톡|카톡 ?아이디|오픈채팅|라인 ?아이디|whatsapp|위챗|wechat|\m\d{2,6}-\d{2,6}-\d{2,7}\M)';
  return new;
end;
$$;

create trigger messages_flag
  before insert on public.messages
  for each row execute function public.flag_suspicious_message();

-- 실시간 전달 (Supabase Realtime)
alter publication supabase_realtime add table public.messages;

-- ---------------------------------------------------------------
-- 2. 매칭 목록에 마지막 메시지 + 7일 무대화 정리
--    매칭 후 7일 동안 아무도 말을 안 걸면 목록에서 조용히 빠짐.
-- ---------------------------------------------------------------
drop function public.get_my_matches();

create function public.get_my_matches()
returns table (
  id uuid, nickname text, age integer, bio text, mbti text,
  interests text[], region_id text, matched_at timestamptz,
  last_message text, last_message_at timestamptz, last_message_mine boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.nickname,
         case when p.birth_year is null then null
              else extract(year from public.seoul_today())::integer - p.birth_year + 1 end,
         p.bio, p.mbti, p.interests, p.region_id, m.created_at,
         lm.body, lm.created_at, lm.sender_id = auth.uid()
  from public.matches m
  join public.profiles p
    on p.id = case when m.user_a = auth.uid() then m.user_b else m.user_a end
  left join lateral (
    select msg.body, msg.created_at, msg.sender_id
    from public.messages msg
    where msg.user_a = m.user_a and msg.user_b = m.user_b
    order by msg.created_at desc
    limit 1
  ) lm on true
  where auth.uid() in (m.user_a, m.user_b)
    and p.status = 'active'
    and (lm.created_at is not null or m.created_at > now() - interval '7 days')
  order by coalesce(lm.created_at, m.created_at) desc;
$$;

revoke execute on function public.get_my_matches() from public, anon;
grant execute on function public.get_my_matches() to authenticated;
