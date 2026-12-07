# 담백

> 오늘, 커피 한잔 할래요?

돈을 내야 연애가 되는 구조는 만들지 않는 **정직한 무료 데이팅앱**입니다.
서울 서부(홍대·마포·공덕·여의도·영등포·당산)부터 시작해 광화문, 강남으로 넓혀 갑니다.
운영 비용을 뺀 수익은 전액 기부합니다.

- 기획안: https://claude.ai/artifact/JNwEJwBo7f6ahSFevnYqk4
- 핵심 기능: **'오늘 시간 돼요'** 토글 (켜면 오늘 만날 수 있는 사람끼리 이어지고, 자정에 저절로 꺼짐)

## 무엇으로 만드나요

| 역할 | 쓰는 도구 | 한 줄 설명 |
| --- | --- | --- |
| 앱 화면 | React Native + Expo (TypeScript) | 코드 하나로 아이폰·안드로이드 앱을 같이 만듭니다 |
| 화면 이동 | Expo Router | `src/app` 폴더의 파일 하나가 화면 하나입니다 |
| 서버·DB | Supabase | 로그인, 데이터 저장, 사진 저장, 실시간 채팅을 서버 없이 씁니다 |

## 처음 실행하기

필요한 것: Node.js 20 이상, 휴대폰에 **Expo Go** 앱(앱스토어·플레이스토어에서 설치).

```bash
npm install          # 처음 한 번, 필요한 부품 설치
cp .env.example .env # 서버 키를 넣을 파일 만들기 (아래 'Supabase 연결' 참고)
npm start            # 개발 서버 시작
```

터미널에 QR 코드가 뜨면 휴대폰 카메라(아이폰) 또는 Expo Go(안드로이드)로 찍으면 앱이 열립니다.
브라우저에서 보려면 `npm run web`.

키를 넣지 않아도 화면은 다 열립니다. '내 정보' 탭 아래에서 서버 연결 상태를 볼 수 있어요.

## 휴대폰에서 보기 (Expo Go, 컴퓨터 설치 없이)

main 에 코드가 들어가면 GitHub이 알아서 새 버전을 올립니다(`.github/workflows/phone-preview.yml`).

1. 휴대폰에 **Expo Go** 앱 설치 (앱스토어·플레이스토어)
2. GitHub 저장소 > **Actions** > **휴대폰 미리보기** > 가장 최근 실행을 누르면 QR 코드가 보임
3. 아이폰은 기본 카메라로, 안드로이드는 Expo Go 안의 **Scan QR code** 로 찍기

처음 한 번은 Expo 토큰을 저장소 비밀값(`EXPO_TOKEN`)으로 등록해야 합니다.

## Supabase 연결

1. https://supabase.com 에서 가입하고 **New project** 를 만듭니다.
   - 이름: `dambaek`, 지역(Region): **Northeast Asia (Seoul)**
   - 데이터베이스 비밀번호는 비밀번호 관리 앱 등에 따로 보관하세요.
2. 프로젝트가 만들어지면 **Project Settings → API** (또는 **Connect** 버튼)에서 두 값을 복사합니다.
   - Project URL
   - publishable key (예전 이름 anon key)
3. `.env` 파일에 붙여 넣습니다.
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
4. `npm start` 를 다시 실행합니다.

> ⚠️ `service_role` / `secret` 키는 앱에 절대 넣지 마세요. 그 키는 모든 데이터를 마음대로 바꿀 수 있습니다.
> `.env` 파일은 git에 올라가지 않도록 막아 두었습니다.

## 소셜 로그인 켜기 (출시 전 한 번)

Supabase 대시보드 > **Authentication > Sign In / Providers** 에서 Kakao, Apple, Google 을 각각 켜고,
각 회사 개발자 콘솔에서 받은 값(Client ID, Secret)을 넣습니다. 이메일·친구목록 권한은 요청하지 않습니다.
**Authentication > URL Configuration > Redirect URLs** 에 `dambaek://auth/callback` 과
개발용 Expo Go 주소(`exp://` 로 시작, 앱 실행 시 확인)를 추가합니다.

키가 없을 때는 시작 화면의 **체험 모드**로 가입 화면을 둘러볼 수 있습니다(저장 안 됨).

## 폴더 구조

```
src/
  app/                 화면 (파일 하나 = 화면 하나)
    _layout.tsx        앱 전체 틀 + 로그인 상태에 따라 갈 수 있는 화면 정하기
    (auth)/            로그인 전
      index.tsx        시작 화면 (헌장 한 문장, 체험 모드)
      login.tsx        카카오·애플·구글 로그인
    (signup)/          로그인 후 가입 단계 (약관 → 닉네임 → 소개·MBTI → 관심사 → 권역 → 서약)
    (tabs)/            아래 탭 4개
      index.tsx        오늘: '오늘 시간 돼요', 오늘의 질문, 오늘의 추천
      chats.tsx        대화
      charter.tsx      정직 헌장
      me.tsx           내 정보
  components/          여러 화면에서 같이 쓰는 부품 (글자, 버튼, 카드, 화면 틀)
  theme/               담백 색·여백·글자 크기
  constants/           권역 8곳, 시간대, 헌장 문구
  features/            기능별 코드 (auth 로그인, profile 프로필, signup 가입 입력값)
  lib/                 Supabase 연결, 환경변수
supabase/
  migrations/          DB 표를 만드는 SQL (아직 비어 있음)
```

괄호로 된 폴더 `(tabs)` 는 주소에는 안 나오고 묶음 역할만 합니다.

## 담백 색상

| 이름 | 색 | 쓰는 곳 |
| --- | --- | --- |
| 오트밀 | `#EFE7DA` | 바탕 |
| 오트밀 밝은 | `#F7F2EA` | 카드 |
| 먹색 | `#2B2A28` | 글자, 기본 버튼 |
| 커피 | `#8A6A4F` | 강조 |
| 세이지 | `#7E9479` | '오늘 시간 돼요' 켜짐 |

색은 `src/theme/colors.ts` 한 곳에서만 바꿉니다.

## 자주 쓰는 명령

```bash
npm start              # 개발 서버
npm run web            # 브라우저로 보기
npm run typecheck      # 코드 오류 검사
npx expo install 패키지  # 부품 추가 (npm install 대신 이걸 써야 버전이 맞음)
```

## 다음 할 일 (MVP)

- [ ] 가입: 카카오·애플·구글 로그인, 본인인증, 사진·소개·관심사, 권역, 실물 인증
- [ ] 추천과 매칭: 하루 5~10명 + 추천 이유, 좋아요, 매칭, '오늘 시간 돼요' 저장과 자정 초기화
- [ ] 오늘의 질문, 오늘의 한 장
- [ ] 채팅과 알림
- [ ] 신고·차단, 스캠 경고
- [ ] 헌장 화면 마무리, 약관·개인정보처리방침
