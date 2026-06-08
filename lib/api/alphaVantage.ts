import axios from 'axios'

const BASE_URL = 'https://www.alphavantage.co/query'
const API_KEY = process.env.ALPHA_VANTAGE_API_KEY!

export async function getQuote(symbol: string) {
  const res = await axios.get(BASE_URL, {
    params: {
      function: 'GLOBAL_QUOTE',
      symbol,
      apikey: API_KEY,
    },
  })
  const data = res.data['Global Quote']
  if (!data || !data['05. price']) return null
  return {
    ticker: symbol,
    price: parseFloat(data['05. price']),
    change: parseFloat(data['09. change']),
    changePercent: parseFloat(data['10. change percent'].replace('%', '')),
    volume: parseInt(data['06. volume']),
    high: parseFloat(data['03. high']),
    low: parseFloat(data['04. low']),
    open: parseFloat(data['02. open']),
    prevClose: parseFloat(data['08. previous close']),
  }
}

export async function getDailyChart(symbol: string, outputsize: 'compact' | 'full' = 'compact') {
  const res = await axios.get(BASE_URL, {
    params: {
      function: 'TIME_SERIES_DAILY',
      symbol,
      outputsize,
      apikey: API_KEY,
    },
  })
  const timeSeries = res.data['Time Series (Daily)']
  if (!timeSeries) return []
  return Object.entries(timeSeries)
    .slice(0, 90)
    .map(([date, values]: [string, any]) => ({
      date,
      open: parseFloat(values['1. open']),
      high: parseFloat(values['2. high']),
      low: parseFloat(values['3. low']),
      close: parseFloat(values['4. close']),
      volume: parseInt(values['5. volume']),
    }))
    .reverse()
}

export async function searchSymbol(keywords: string) {
  const res = await axios.get(BASE_URL, {
    params: {
      function: 'SYMBOL_SEARCH',
      keywords,
      apikey: API_KEY,
    },
  })
  return res.data.bestMatches?.map((m: any) => ({
    ticker: m['1. symbol'],
    name: m['2. name'],
    type: m['3. type'],
    region: m['4. region'],
    currency: m['8. currency'],
  })) || []
}

export async function getCompanyOverview(symbol: string) {
  const res = await axios.get(BASE_URL, {
    params: {
      function: 'OVERVIEW',
      symbol,
      apikey: API_KEY,
    },
  })
  return res.data
}

export async function getRSI(symbol: string) {
  const res = await axios.get(BASE_URL, {
    params: {
      function: 'RSI',
      symbol,
      interval: 'daily',
      time_period: 14,
      series_type: 'close',
      apikey: API_KEY,
    },
  })
  const data = res.data['Technical Analysis: RSI']
  if (!data) return null
  const latest = Object.entries(data)[0]
  return {
    date: latest[0],
    rsi: parseFloat((latest[1] as any)['RSI']),
  }
}

export async function getMACD(symbol: string) {
  const res = await axios.get(BASE_URL, {
    params: {
      function: 'MACD',
      symbol,
      interval: 'daily',
      series_type: 'close',
      apikey: API_KEY,
    },
  })
  const data = res.data['Technical Analysis: MACD']
  if (!data) return null
  const latest = Object.entries(data)[0]
  const values = latest[1] as any
  return {
    date: latest[0],
    macd: parseFloat(values['MACD']),
    signal: parseFloat(values['MACD_Signal']),
    histogram: parseFloat(values['MACD_Hist']),
  }
}
