// 주요 종목 한국어/표준 기업명 사전
// Alpha Vantage 기업 개요(OVERVIEW) 조회가 실패하거나(무료 한도) 한국 종목이라
// 이름을 얻지 못할 때 폴백으로 사용한다.
export const COMPANY_NAMES: Record<string, string> = {
  // 미국
  AAPL: '애플',
  MSFT: '마이크로소프트',
  NVDA: '엔비디아',
  GOOGL: '알파벳(구글)',
  AMZN: '아마존',
  META: '메타',
  TSLA: '테슬라',
  SPY: 'SPDR S&P500 ETF',
  QQQ: '인베스코 QQQ ETF',
  'BRK.B': '버크셔 해서웨이',
  // 한국
  '005930.KS': '삼성전자',
  '000660.KS': 'SK하이닉스',
  '035420.KS': 'NAVER',
  '051910.KS': 'LG화학',
  '006400.KS': '삼성SDI',
  '035720.KS': '카카오',
  '005380.KS': '현대차',
  '068270.KS': '셀트리온',
}

// 티커 → 표시용 기업명 (사전에 없으면 주어진 fallback, 그것도 없으면 티커)
export function resolveCompanyName(ticker: string, fallback?: string): string {
  if (COMPANY_NAMES[ticker]) return COMPANY_NAMES[ticker]
  if (fallback && fallback !== ticker) return fallback
  return ticker
}
