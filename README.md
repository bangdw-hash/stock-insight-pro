# 스톡인사이트 프로 (stock-insight-pro)

미국·한국 주식 추천, 기업 분석, 가상 투자, 예측 성과 추적, 일일 알림을 제공하는 풀스택 주식 인사이트 서비스입니다. 모든 UI는 한국어로 제공됩니다.

## 기술 스택

- **프론트엔드**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts, Lucide Icons
- **백엔드**: Next.js API Routes
- **데이터베이스 / 인증**: Supabase (PostgreSQL + Auth: Google OAuth, 이메일 매직링크)
- **주식 데이터**: Alpha Vantage API + Yahoo Finance (폴백)
- **AI 분석**: Anthropic Claude API (`claude-sonnet-4-20250514`)
- **알림**: Resend (이메일), Telegram Bot API
- **스케줄러**: GitHub Actions (매일 KST 08:00 추천 / KST 09:00 성과 체크)
- **배포**: Vercel

## 주요 기능

| 페이지 | 설명 |
|---|---|
| 홈 (`/`) | 시장 지수 요약, 오늘의 추천 Top 5, 포트폴리오 미니 위젯 |
| 종목 탐색 (`/stocks`) | 종목 검색, 미국/한국 필터, 추천 카드 목록 |
| 종목 상세 (`/stocks/[ticker]`) | 캔들 차트, 기술적/기본적 분석, AI 리포트, 가상 매수 |
| 가상 포트폴리오 (`/portfolio`) | 1,000만원 가상 자금 모의 투자, 자산 구성, 손익 추적 |
| 예측 성과 (`/tracker`) | 1일·5일·20일 적중률 게이지, 예측 히스토리 |
| 설정 (`/settings`) | 로그인, 이메일/텔레그램 알림 설정 |

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

> shadcn/ui 컴포넌트(`components/ui/*`)는 이미 포함되어 있어 별도 초기화가 필요 없습니다.
> 추가 컴포넌트가 필요하면 `npx shadcn@latest add <component>` 를 사용하세요.

### 2. 환경변수 설정

`.env.example` 을 복사해 `.env.local` 을 만들고 값을 채웁니다.

```bash
cp .env.example .env.local
```

| 변수 | 설명 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 프로젝트 키 |
| `SUPABASE_SERVICE_ROLE_KEY` | 크론·배치용 서비스 롤 키 |
| `ALPHA_VANTAGE_API_KEY` | 주식 시세/지표 |
| `ANTHROPIC_API_KEY` | Claude AI 리포트 |
| `RESEND_API_KEY` / `NOTIFICATION_EMAIL` | 이메일 알림 |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | 텔레그램 알림 |
| `CRON_SECRET` | GitHub Actions 크론 인증용 비밀문자열 |

### 3. 데이터베이스 마이그레이션

Supabase SQL Editor에서 [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql) 을 실행합니다. 테이블·RLS 정책·신규 사용자 프로필 자동 생성 트리거가 함께 생성됩니다.

### 4. 개발 서버 실행

```bash
npm run dev
```

http://localhost:3000 에서 확인합니다.

## 배포 (Vercel)

1. GitHub 레포지토리를 Vercel에 연결합니다.
2. Vercel 프로젝트 환경변수에 위 표의 값을 모두 등록합니다.
3. 배포 후 도메인을 GitHub Secret `APP_URL` 에 등록합니다.

## GitHub Actions Secrets

`Settings > Secrets and variables > Actions` 에 등록:

`APP_URL`, `CRON_SECRET`, `ALPHA_VANTAGE_API_KEY`, `ANTHROPIC_API_KEY`, `RESEND_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `NOTIFICATION_EMAIL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`

크론 워크플로:
- [`morning-cron.yml`](.github/workflows/morning-cron.yml) — 매일 KST 08:00 추천 생성·알림
- [`performance-check.yml`](.github/workflows/performance-check.yml) — 매일 KST 09:00 성과 체크

## 면책 조항

본 서비스의 모든 추천·분석은 AI 및 기술적 지표 기반 **참고 자료**이며, 투자 손익에 대한 법적 책임을 지지 않습니다. 투자 판단은 본인의 책임 하에 하시기 바랍니다.
