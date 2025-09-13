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
    
    // Debug logging for Alpha Vantage responses
    console.log(`🔍 Alpha Vantage ${params.function} response for ${params.symbol}:`, {
      hasData: !!data,
      keys: Object.keys(data || {}),
      hasError: !!data['Error Message'],
      hasNote: !!data['Note'],
      sampleData: params.function === 'OVERVIEW' ? data.Symbol : 'N/A'
    });
    
    // Check for Alpha Vantage error responses
    if (data['Error Message']) {
      console.error(`❌ Alpha Vantage error for ${params.function}:`, data['Error Message']);
      throw new Error(`Alpha Vantage error: ${data['Error Message']}`);
    }
    
    if (data['Note']) {
      console.error(`⚠️ Alpha Vantage rate limit for ${params.function}:`, data['Note']);
      throw new Error(`Alpha Vantage rate limit: ${data['Note']}`);
    }
    
    // Check for Information responses (silent failures)
    if (data['Information']) {
      console.error(`⚠️ Alpha Vantage information response for ${params.function}:`, data['Information']);
      throw new Error(`Alpha Vantage information: ${data['Information']}`);
    }
    
    // Check for empty indicator payloads
    if (params.function.startsWith('RSI') || params.function.startsWith('MACD') || params.function.startsWith('SMA')) {
      const indicatorKey = `Technical Analysis: ${params.function.split('_')[0]}`;
      if (data[indicatorKey] && Object.keys(data[indicatorKey]).length === 0) {
        console.error(`⚠️ Empty ${params.function} data for ${params.symbol}`);
        throw new Error(`Empty ${params.function} data returned`);
      }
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
      
      // Fetch data sequentially to avoid rate limits (max 5/min for free tier)
      const overview = await this.getCompanyOverview(symbol);
      await this.delay(200); // Small delay between requests
      
      const rsiData = await this.getTechnicalIndicator(symbol, 'RSI', { time_period: '14', series_type: 'close' });
      await this.delay(200);
      
      const macdData = await this.getTechnicalIndicator(symbol, 'MACD', { series_type: 'close' });
      await this.delay(200);
      
      // Get time series data to compute SMAs locally (more efficient than 2 separate calls)
      const timeSeriesData = await this.makeRequest({
        function: 'TIME_SERIES_DAILY',
        symbol: symbol.toUpperCase(),
        outputsize: 'compact'
      });
      await this.delay(200);
      
      const incomeStatement = await this.getIncomeStatement(symbol);
      await this.delay(200);
      
      const balanceSheet = await this.getBalanceSheet(symbol);
      
      // Compute SMAs from time series data
      const { sma20, sma50 } = this.computeSMAs(timeSeriesData);

      // Extract the most recent technical indicator values
      const rsiValues = rsiData['Technical Analysis: RSI'] || {};
      const latestRsiDate = Object.keys(rsiValues)[0];
      const rsi = latestRsiDate ? rsiValues[latestRsiDate]?.RSI || 'N/A' : 'N/A';

      const macdValues = macdData['Technical Analysis: MACD'] || {};
      const latestMacdDate = Object.keys(macdValues)[0];
      const macd = latestMacdDate ? macdValues[latestMacdDate] : null;

      // SMAs are now computed locally from time series data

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
          sma20: sma20,
          sma50: sma50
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

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private computeSMAs(timeSeriesData: any): { sma20: string; sma50: string } {
    try {
      const timeSeries = timeSeriesData['Time Series (Daily)'] || {};
      const dates = Object.keys(timeSeries).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
      
      if (dates.length < 50) {
        return { sma20: 'N/A', sma50: 'N/A' };
      }
      
      // Compute 20-day SMA
      let sum20 = 0;
      for (let i = 0; i < 20; i++) {
        const closePrice = parseFloat(timeSeries[dates[i]]['4. close']);
        if (isNaN(closePrice)) {
          return { sma20: 'N/A', sma50: 'N/A' };
        }
        sum20 += closePrice;
      }
      const sma20 = (sum20 / 20).toFixed(2);
      
      // Compute 50-day SMA
      let sum50 = 0;
      for (let i = 0; i < 50; i++) {
        const closePrice = parseFloat(timeSeries[dates[i]]['4. close']);
        if (isNaN(closePrice)) {
          return { sma20, sma50: 'N/A' };
        }
        sum50 += closePrice;
      }
      const sma50 = (sum50 / 50).toFixed(2);
      
      return { sma20, sma50 };
    } catch (error) {
      console.warn('Error computing SMAs:', error);
      return { sma20: 'N/A', sma50: 'N/A' };
    }
  }
}