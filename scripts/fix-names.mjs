// 기존 추천 행의 종목명을 한국어로 교정 (UTF-8 안전)
const SRK = process.env.SUPABASE_SERVICE_ROLE_KEY
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const BASE = `${URL}/rest/v1/stock_recommendations`

const names = {
  AAPL: '애플',
  NVDA: '엔비디아',
  MSFT: '마이크로소프트',
  '005930.KS': '삼성전자',
  '000660.KS': 'SK하이닉스',
  '035420.KS': 'NAVER',
}

for (const [ticker, name] of Object.entries(names)) {
  const res = await fetch(`${BASE}?ticker=eq.${encodeURIComponent(ticker)}`, {
    method: 'PATCH',
    headers: {
      apikey: SRK,
      Authorization: `Bearer ${SRK}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ company_name: name }),
  })
  console.log(`${ticker} -> ${name}: ${res.status}`)
}
