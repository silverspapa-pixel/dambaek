# supabase 폴더

서버(데이터베이스) 설정을 코드로 남겨 두는 곳입니다.

- `migrations/`: 표(테이블)를 만들거나 바꾸는 SQL 파일을 순서대로 넣습니다.

## 적용하는 방법 (지금은 손으로)

1. Supabase 대시보드에서 담백 프로젝트를 엽니다.
2. 왼쪽 메뉴 **SQL Editor** → **New query**.
3. `migrations/` 안의 파일을 **이름 순서대로** 하나씩 열어 내용을 통째로 붙여 넣고 **Run**.
4. 왼쪽 **Table Editor** 에 `profiles`, `profile_photos` 가 보이면 성공입니다.

한 번 적용한 파일은 다시 실행하지 마세요(같은 표를 또 만들려고 해서 오류가 납니다).

## 지금 있는 표

| 파일 | 내용 |
| --- | --- |
| `20261207000000_profiles.sql` | 프로필(닉네임, 한 줄 소개, MBTI, 관심사, 권역, 서약), 프로필 사진, 사진 저장소 |
| `20261208000000_today_and_recommendations.sql` | '오늘 시간 돼요' 기록(서울 기준 오늘만 유효), 오늘의 추천 함수(최대 10명, 추천 이유), 지난 기록 정리 함수 |
| `20261208010000_likes_and_matches.sql` | 좋아요(하루 20개), 서로 좋아요면 자동 매칭, 나를 좋아한 사람·매칭 목록 함수 |
| `20261208020000_chat.sql` | 매칭된 두 사람만 대화, 사기 의심 문구 표시, 실시간 수신, 7일 동안 대화 없는 매칭 정리 |
| `20261208030000_blocks_and_reports.sql` | 차단(서로 안 보임, 좋아요·매칭·대화 정리), 신고(최근 대화 증거 보관 + 자동 차단, 3명 신고 시 계정 멈춤) |

### 자정 정리 예약 (한 번만)

대시보드 > **Integrations > Cron** (또는 Database > Extensions 에서 `pg_cron` 켜기) 후 SQL Editor 에서:

```sql
select cron.schedule('dambaek-clear-availability', '5 15 * * *', 'select public.clear_expired_availability()');
```

UTC 15:05 = 서울 00:05. 예약을 안 해도 지난 날짜 기록은 추천에 쓰이지 않습니다(지워지지만 않을 뿐).

보안 규칙: 지금은 **자기 프로필과 자기 사진만** 보고 고칠 수 있습니다.
본인인증·실물 인증 결과 칸은 앱에서 못 고치고 서버만 바꿉니다.
다른 사람 프로필은 나중에 '오늘의 추천' 서버 함수로만 보여 줄 예정입니다.

나중에 Supabase CLI를 쓰면 `npx supabase link`, `npx supabase db push` 로 자동 적용할 수 있습니다.
