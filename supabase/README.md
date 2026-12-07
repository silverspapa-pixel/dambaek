# supabase 폴더

서버(데이터베이스) 설정을 코드로 남겨 두는 곳입니다.

- `migrations/`: 표(테이블)를 만들거나 바꾸는 SQL 파일을 순서대로 넣습니다.
  예: `20261210_profiles.sql`
- 아직 비어 있습니다. 가입·프로필 단계부터 하나씩 추가합니다.

나중에 Supabase CLI를 쓰면 `npx supabase init`, `npx supabase db push` 로 이 파일들을 서버에 적용할 수 있습니다.
