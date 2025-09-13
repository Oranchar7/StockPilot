import { StockAnalysis } from '../services/stockAnalysis.js';

interface AlphaVantageOverview {
  Symbol: string;
  Name: string;
  MarketCapitalization: string;
  PERatio: string;
  DividendYield: string;
  EPS: string;
  RevenueTTM: string;
  ProfitMargin: string;
  BookValue: string;
  DividendPerShare: string;
  '52WeekHigh': string;
  '52WeekLow': string;
  'Beta': string;
  Currency: string;
}

interface TechnicalIndicatorResponse {
  'Meta Data': Record<string, string>;
  'Technical Analysis: RSI'?: Record<string, { RSI: string }>;
  'Technical Analysis: MACD'?: Record<string, { MACD: string; MACD_Hist: string; MACD_Signal: string }>;
  'Technical Analysis: SMA'?: Record<string, { SMA: string }>;
}

interface AlphaVantageIncomeStatement {
  symbol: string;
  annualReports: Array<{
    fiscalDateEnding: string;
    reportedCurrency: string;
    totalRevenue: string;
    grossProfit: string;
    netIncome: string;
    operatingIncome: string;
  }>;
  quarterlyReports: Array<{
    fiscalDateEnding: string;
    reportedCurrency: string;
    totalRevenue: string;
    grossProfit: string;
    netIncome: string;
    operatingIncome: string;
  }>;
}

interface AlphaVantageBalanceSheet {
  symbol: string;
  annualReports: Array<{
    fiscalDateEnding: string;
    reportedCurrency: string;
    totalAssets: string;
    totalLiabilities: string;
    totalShareholderEquity: string;
    cashAndCashEquivalentsAtCarryingValue: string;
    totalCurrentLiabilities: string;
  }>;
}

export interface RealFinancialData {
  overview: {
    marketCap: string;
    peRatio: string;
    eps: string;
    revenue: string;
    profitMargin: string;
    dividendYield: string;
    beta: string;
    bookValue: string;
    week52High: string;
    week52Low: string;
  };
  technicalIndicators: {
    rsi: string;
    macd: {
      value: string;
      signal: string;
      histogram: string;
    };
    sma20: string;
    sma50: string;
  };
  fundamentals: {
    latestRevenue: string;
    latestNetIncome: string;
    totalAssets: string;
    totalLiabilities: string;
    cashPosition: string;
  };
  dataTimestamp: string;
  dataSources: string[];
}

export class AlphaVantageService {
  private apiKey: string;
  private baseUrl = 'https://www.alphavantage.co/query';

  constructor() {
    this.apiKey = process.env.ALPHA_VANTAGE_API_KEY || '';
    if (!this.apiKey) {
      console.warn('Alpha Vantage API key not configured - using fallback data');
    }
  }

  private async makeRequest(params: Record<string, string>): Promise<any> {
    if (!this.apiKey) {
      throw new Error('Alpha Vantage API key not configured');
    }

    const url = new URL(this.baseUrl);
    Object.entries({ ...params, apikey: this.apiKey }).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });

    console.log(`Making Alpha Vantage request: ${params.function} for ${params.symbol}`);
    
    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`Alpha Vantage API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    // Check for Alpha Vantage error responses
    if (data['Error Message']) {
      throw new Error(`Alpha Vantage error: ${data['Error Message']}`);
    }
    
    if (data['Note']) {
      throw new Error(`Alpha Vantage rate limit: ${data['Note']}`);
    }

    return data;
  }

  async getCompanyOverview(symbol: string): Promise<AlphaVantageOverview> {
    return this.makeRequest({
      function: 'OVERVIEW',
      symbol: symbol.toUpperCase()
    });
  }

  async getTechnicalIndicator(symbol: string, indicator: string, params: Record<string, string> = {}): Promise<TechnicalIndicatorResponse> {
    return this.makeRequest({
      function: indicator,
      symbol: symbol.toUpperCase(),
      interval: 'daily',
      ...params
    });
  }

  async getIncomeStatement(symbol: string): Promise<AlphaVantageIncomeStatement> {
    return this.makeRequest({
      function: 'INCOME_STATEMENT',
      symbol: symbol.toUpperCase()
    });
  }

  async getBalanceSheet(symbol: string): Promise<AlphaVantageBalanceSheet> {
    return this.makeRequest({
      function: 'BALANCE_SHEET',
      symbol: symbol.toUpperCase()
    });
  }

  async getRealFinancialData(symbol: string): Promise<RealFinancialData> {
    try {
      console.log(`Fetching real financial data for ${symbol}...`);
      
      // Fetch all data in parallel (but be mindful of rate limits)
      const [overview, rsiData, macdData, sma20Data, sma50Data, incomeStatement, balanceSheet] = await Promise.all([
        this.getCompanyOverview(symbol),
        this.getTechnicalIndicator(symbol, 'RSI', { time_period: '14', series_type: 'close' }),
        this.getTechnicalIndicator(symbol, 'MACD', { series_type: 'close' }),
        this.getTechnicalIndicator(symbol, 'SMA', { time_period: '20', series_type: 'close' }),
        this.getTechnicalIndicator(symbol, 'SMA', { time_period: '50', series_type: 'close' }),
        this.getIncomeStatement(symbol),
        this.getBalanceSheet(symbol)
      ]);

      // Extract the most recent technical indicator values
      const rsiValues = rsiData['Technical Analysis: RSI'] || {};
      const latestRsiDate = Object.keys(rsiValues)[0];
      const rsi = latestRsiDate ? rsiValues[latestRsiDate]?.RSI || 'N/A' : 'N/A';

      const macdValues = macdData['Technical Analysis: MACD'] || {};
      const latestMacdDate = Object.keys(macdValues)[0];
      const macd = latestMacdDate ? macdValues[latestMacdDate] : null;

      const sma20Values = sma20Data['Technical Analysis: SMA'] || {};
      const latestSma20Date = Object.keys(sma20Values)[0];
      const sma20 = latestSma20Date ? sma20Values[latestSma20Date]?.SMA || 'N/A' : 'N/A';

      const sma50Values = sma50Data['Technical Analysis: SMA'] || {};
      const latestSma50Date = Object.keys(sma50Values)[0];
      const sma50 = latestSma50Date ? sma50Values[latestSma50Date]?.SMA || 'N/A' : 'N/A';

      // Get latest financial data
      const latestIncome = incomeStatement.annualReports?.[0];
      const latestBalance = balanceSheet.annualReports?.[0];

      const realData: RealFinancialData = {
        overview: {
          marketCap: this.formatNumber(overview.MarketCapitalization) || 'N/A',
          peRatio: overview.PERatio || 'N/A',
          eps: overview.EPS || 'N/A',
          revenue: this.formatNumber(overview.RevenueTTM) || 'N/A',
          profitMargin: overview.ProfitMargin ? `${(parseFloat(overview.ProfitMargin) * 100).toFixed(2)}%` : 'N/A',
          dividendYield: overview.DividendYield ? `${(parseFloat(overview.DividendYield) * 100).toFixed(2)}%` : 'N/A',
          beta: overview.Beta || 'N/A',
          bookValue: overview.BookValue || 'N/A',
          week52High: overview['52WeekHigh'] || 'N/A',
          week52Low: overview['52WeekLow'] || 'N/A'
        },
        technicalIndicators: {
          rsi: rsi !== 'N/A' ? parseFloat(rsi).toFixed(2) : 'N/A',
          macd: {
            value: macd?.MACD ? parseFloat(macd.MACD).toFixed(4) : 'N/A',
            signal: macd?.MACD_Signal ? parseFloat(macd.MACD_Signal).toFixed(4) : 'N/A',
            histogram: macd?.MACD_Hist ? parseFloat(macd.MACD_Hist).toFixed(4) : 'N/A'
          },
          sma20: sma20 !== 'N/A' ? parseFloat(sma20).toFixed(2) : 'N/A',
          sma50: sma50 !== 'N/A' ? parseFloat(sma50).toFixed(2) : 'N/A'
        },
        fundamentals: {
          latestRevenue: this.formatNumber(latestIncome?.totalRevenue) || 'N/A',
          latestNetIncome: this.formatNumber(latestIncome?.netIncome) || 'N/A',
          totalAssets: this.formatNumber(latestBalance?.totalAssets) || 'N/A',
          totalLiabilities: this.formatNumber(latestBalance?.totalLiabilities) || 'N/A',
          cashPosition: this.formatNumber(latestBalance?.cashAndCashEquivalentsAtCarryingValue) || 'N/A'
        },
        dataTimestamp: new Date().toISOString(),
        dataSources: [
          'Alpha Vantage API',
          `Technical data as of ${latestRsiDate || 'latest available'}`,
          `Fundamental data as of ${latestIncome?.fiscalDateEnding || 'latest available'}`
        ]
      };

      console.log(`Successfully fetched real financial data for ${symbol}`);
      return realData;

    } catch (error) {
      console.error(`Error fetching real financial data for ${symbol}:`, error);
      throw error;
    }
  }

  private formatNumber(value: string | undefined): string {
    if (!value || value === 'None' || value === '0') return 'N/A';
    
    const num = parseFloat(value);
    if (isNaN(num)) return 'N/A';
    
    if (num >= 1e12) {
      return `$${(num / 1e12).toFixed(2)}T`;
    } else if (num >= 1e9) {
      return `$${(num / 1e9).toFixed(2)}B`;
    } else if (num >= 1e6) {
      return `$${(num / 1e6).toFixed(2)}M`;
    } else if (num >= 1e3) {
      return `$${(num / 1e3).toFixed(2)}K`;
    } else {
      return `$${num.toFixed(2)}`;
    }
  }
}