-- ============================================================
-- 스톡인사이트 프로 — 개인 단일 사용자 모드 스키마
-- 로그인(auth) 없이 고정 프로필 1건으로 동작한다.
-- 모든 DB 접근은 서버에서 service_role 키로만 수행한다.
-- ============================================================

-- 사용자 프로필 (단일)
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  email text,
  display_name text,
  notification_email text,
  telegram_chat_id text,
  notify_email boolean default true,
  notify_telegram boolean default false,
  notify_time text default '08:00',
  virtual_balance numeric default 10000000,
  created_at timestamptz default now()
);

-- 주식 추천 기록
create table if not exists stock_recommendations (
  id uuid default gen_random_uuid() primary key,
  ticker text not null,
  market text not null check (market in ('KR', 'US')),
  company_name text not null,
  recommendation_type text not null check (recommendation_type in ('강력매수', '매수', '보유', '매도', '강력매도')),
  target_price numeric,
  stop_loss_price numeric,
  entry_price numeric not null,
  rationale text,
  ai_report text,
  technical_score numeric,
  fundamental_score numeric,
  total_score numeric,
  recommended_at timestamptz default now(),
  -- 성과 추적
  result_1d numeric,
  result_5d numeric,
  result_20d numeric,
  status_1d text check (status_1d in ('성공', '실패', '진행중', null)),
  status_5d text check (status_5d in ('성공', '실패', '진행중', null)),
  status_20d text check (status_20d in ('성공', '실패', '진행중', null)),
  checked_at timestamptz
);

-- 가상 포트폴리오 보유 종목
create table if not exists virtual_holdings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  ticker text not null,
  market text not null,
  company_name text not null,
  quantity numeric not null,
  avg_buy_price numeric not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 가상 거래 내역
create table if not exists virtual_transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  ticker text not null,
  market text not null,
  company_name text not null,
  transaction_type text not null check (transaction_type in ('매수', '매도')),
  quantity numeric not null,
  price numeric not null,
  total_amount numeric not null,
  created_at timestamptz default now()
);

-- 알림 발송 로그
create table if not exists notification_logs (
  id uuid default gen_random_uuid() primary key,
  type text not null check (type in ('이메일', '텔레그램', '웹푸시')),
  recipient text not null,
  subject text,
  content text,
  status text check (status in ('성공', '실패')),
  sent_at timestamptz default now()
);

-- ------------------------------------------------------------
-- RLS: 모든 접근은 서버의 service_role 키로 수행하므로 RLS를 우회한다.
-- anon 키로의 직접 접근은 차단하되, 추천 데이터는 공개 조회를 허용한다.
-- ------------------------------------------------------------
alter table profiles enable row level security;
alter table virtual_holdings enable row level security;
alter table virtual_transactions enable row level security;
alter table stock_recommendations enable row level security;

create policy "추천 공개 조회" on stock_recommendations for select using (true);

-- ------------------------------------------------------------
-- 개인 사용자 프로필 시드 (.env.local 값과 동일하게 미리 설정)
-- ------------------------------------------------------------
insert into profiles (id, email, display_name, notification_email, notify_email, notify_telegram, telegram_chat_id, notify_time, virtual_balance)
values (
  '00000000-0000-0000-0000-000000000001',
  'bangdw@gmail.com',
  '나의 투자',
  'bangdw@gmail.com',
  true,
  true,
  '5259312151',
  '08:00',
  10000000
)
on conflict (id) do nothing;
