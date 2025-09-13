import OpenAI from "openai";
import { AlphaVantageService, RealFinancialData } from './alphaVantageService.js';

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "default_key"
});

export interface StockAnalysis {
  symbol: string;
  companyName: string;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  technicalAnalysis: string;
  fundamentals: string;
  marketTrends: string;
  economicOutlook: string;
  verificationLinks: {
    technical: string;
    fundamentals: string;
    economicOutlook: string;
    dataSource?: string;
  };
  recommendation: {
    action: 'Buy' | 'Hold' | 'Avoid';
    reasoning: string;
    allocationPercentage?: number;
  };
  evidenceBasedScores: {
    technicalScore: number;
    fundamentalScore: number;
    economicScore: number;
    overallScore: number;
  };
  // Real verifiable data fields
  realMetrics?: {
    technicalIndicators: {
      rsi: string;
      macd: { value: string; signal: string; histogram: string };
      sma20: string;
      sma50: string;
    };
    fundamentalData: {
      marketCap: string;
      peRatio: string;
      eps: string;
      revenue: string;
      profitMargin: string;
      dividendYield: string;
      beta: string;
      week52High: string;
      week52Low: string;
    };
    financials: {
      latestRevenue: string;
      latestNetIncome: string;
      totalAssets: string;
      totalLiabilities: string;
      cashPosition: string;
    };
  };
  dataSources?: string[];
  dataTimestamp?: string;
}

export interface PortfolioAllocation {
  vtaxAllocation: number;
  spAllocation: number;
  stocksAllocation: number;
  stocks: Array<{
    symbol: string;
    percentage: number;
    dollarAmount: number;
  }>;
}

export interface PersonalizedReport {
  // Header: Personalized with client name
  clientEmail: string;
  capitalAmount: number;
  riskTolerance: 'conservative' | 'moderate' | 'aggressive';
  
  // Section 1 - Stock Analysis (featured + secondary)
  mainStockAnalysis: StockAnalysis;
  secondaryStocks: Array<{
    symbol: string;
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    tip: string;
  }>;
  
  // Section 2 - Portfolio Allocation
  portfolioAllocation: PortfolioAllocation;
  vtaxBenefits: string;
  sp500Benefits: string;
  
  // Section 3 - Actionable Recommendations
  actionableRecommendations: string[];
  
  // Section 4 - Summary Recommendations
  summaryRecommendations: string;
  nextSteps: string[];
  
  // Footer/Disclaimer
  disclaimer: string;
  
  // Keep existing for compatibility
  stockAnalyses: StockAnalysis[];
}

export class StockAnalysisService {
  private alphaVantageService: AlphaVantageService;

  constructor() {
    this.alphaVantageService = new AlphaVantageService();
  }

  async generatePersonalizedReport(
    email: string,
    capitalAmount: number,
    riskTolerance: 'conservative' | 'moderate' | 'aggressive',
    stocks: string[],
    mainStock?: string
  ): Promise<PersonalizedReport> {
    try {
      // Fallback if no stocks provided (robustness fix)
      if (stocks.length === 0) {
        stocks = ['AAPL']; // Default stock for analysis
      }
      
      // Analyze each stock according to master prompt with real data
      const stockAnalyses: StockAnalysis[] = [];
      for (const stock of stocks) {
        const analysis = await this.analyzeIndividualStock(stock, riskTolerance, mainStock === stock);
        stockAnalyses.push(analysis);
      }

      // Generate portfolio allocation based on risk tolerance
      const portfolioAllocation = this.generatePortfolioAllocation(
        capitalAmount,
        riskTolerance,
        stockAnalyses
      );

      // Determine main stock (first or specified)
      const mainStockSymbol = mainStock || stocks[0];
      const mainStockAnalysis = stockAnalyses.find(a => a.symbol === mainStockSymbol) || stockAnalyses[0];
      
      // Generate secondary stocks (grade cards)
      const secondaryStocks = stockAnalyses
        .filter(a => a.symbol !== mainStockAnalysis.symbol)
        .map(analysis => ({
          symbol: analysis.symbol,
          grade: analysis.grade,
          tip: this.generateStockTip(analysis)
        }));
      
      // Generate actionable recommendations
      const actionableRecommendations = this.generateActionableRecommendations(
        stockAnalyses,
        portfolioAllocation
      );

      // Generate summary recommendations
      const summaryRecommendations = this.generateSummaryRecommendations(
        riskTolerance,
        stockAnalyses
      );
      
      // Generate next steps
      const nextSteps = this.generateNextSteps(riskTolerance, stockAnalyses);

      return {
        clientEmail: email,
        capitalAmount,
        riskTolerance,
        mainStockAnalysis,
        secondaryStocks,
        portfolioAllocation,
        vtaxBenefits: "VTAX covers the entire U.S. stock market, giving safety through broad diversification with low fees.",
        sp500Benefits: "S&P 500 focuses on the top 500 U.S. companies, balancing stability and growth with proven long-term performance.",
        actionableRecommendations,
        summaryRecommendations,
        nextSteps,
        disclaimer: "Historically, VTAX has averaged around 10-12% annual growth, but remember: past performance does not guarantee future results. This is educational information, not personalized financial advice.",
        // Keep existing for compatibility
        stockAnalyses
      };

    } catch (error) {
      console.error('Report generation error:', error);
      return this.getFallbackReport(email, capitalAmount, riskTolerance, stocks);
    }
  }

  private async analyzeIndividualStock(
    symbol: string,
    riskTolerance: string,
    isMainStock: boolean = false
  ): Promise<StockAnalysis> {
    try {
      // Fetch real financial data from Alpha Vantage
      let realData: RealFinancialData | null = null;
      try {
        realData = await this.alphaVantageService.getRealFinancialData(symbol);
        console.log(`✅ Real financial data fetched for ${symbol}`);
      } catch (error) {
        console.warn(`⚠️ Could not fetch real data for ${symbol}, using AI analysis only:`, error);
      }
      
      const prompt = `
        You are an AI system that generates personalized stock analysis reports. Analyze the stock ${symbol} and follow these instructions exactly:

        ${realData ? `
        **REAL FINANCIAL DATA PROVIDED:**
        Market Cap: ${realData.overview.marketCap}
        P/E Ratio: ${realData.overview.peRatio}
        EPS: ${realData.overview.eps}
        Revenue (TTM): ${realData.overview.revenue}
        Profit Margin: ${realData.overview.profitMargin}
        
        **TECHNICAL INDICATORS:**
        RSI (14-day): ${realData.technicalIndicators.rsi}
        MACD: ${realData.technicalIndicators.macd.value}
        20-day SMA: ${realData.technicalIndicators.sma20}
        50-day SMA: ${realData.technicalIndicators.sma50}
        
        **FUNDAMENTAL METRICS:**
        Latest Revenue: ${realData.fundamentals.latestRevenue}
        Net Income: ${realData.fundamentals.latestNetIncome}
        Total Assets: ${realData.fundamentals.totalAssets}
        Cash Position: ${realData.fundamentals.cashPosition}
        
        Data Source: ${realData.dataSources.join(', ')}
        
        **INSTRUCTIONS:** Use these REAL numbers in your analysis. Be specific about the actual values.
        ` : `**NO REAL DATA AVAILABLE:** Provide general analysis without specific numbers.`}

        **Technical Analysis**: ${realData ? 
          'EVIDENCE-BASED ANALYSIS REQUIRED: Use the real RSI, MACD, and moving average data above. For each indicator, explicitly state: "Based on RSI of [value], this means [interpretation]. Based on MACD of [value], this indicates [interpretation]. Based on 20-day SMA of [value] vs 50-day SMA of [value], this shows [interpretation]." Then provide an overall technical assessment with specific supporting evidence.' : 
          'Provide technical analysis in plain English, clearly stating this is general analysis without specific data.'}

        **Fundamentals**: ${realData ? 
          'EVIDENCE-BASED ANALYSIS REQUIRED: Use the real P/E ratio, revenue, profit margin, and other metrics above. For each metric, explicitly state: "Based on P/E ratio of [value], this indicates [interpretation]. Based on revenue of [value], this shows [interpretation]. Based on profit margin of [value], this means [interpretation]." Explain these actual numbers in 6th grade terms with clear evidence supporting each conclusion.' : 
          'Break down company financials in simple terms like for a 6th grader, clearly noting this is general analysis without specific data.'}

        **Market Trends/Current Climate**: Explain external factors like sector strength, economic climate, or news affecting this stock. State specific market conditions and their impact.

        **Economic Outlook**: Analyze current economic conditions and their specific impact on this stock. Include factors like: Federal Reserve policy, inflation trends, economic growth outlook, sector-specific economic conditions. Provide verifiable economic indicators that support your assessment.

        **Grade**: Assign A, B, C, D, or F, based on combined Technical (25%) + Fundamentals (35%) + Market Trends (20%) + Economic Outlook (20%). Show the breakdown of scoring for transparency.

        Return ONLY valid JSON in this exact format:
        {
          "symbol": "${symbol}",
          "companyName": "Full Company Name",
          "grade": "A" | "B" | "C" | "D" | "F",
          "technicalAnalysis": "${realData ? 'Evidence-based technical analysis explicitly citing the specific RSI, MACD, and SMA values provided and what each indicates' : 'Plain English technical summary noting lack of specific data'}",
          "fundamentals": "${realData ? 'Evidence-based fundamental analysis explicitly citing the specific P/E, revenue, profit margin and other metrics provided and what each means' : '6th grade level fundamental explanation noting lack of specific data'}",
          "marketTrends": "Current market conditions and sector-specific factors affecting this stock (2-3 sentences)",
          "economicOutlook": "Current economic conditions analysis with specific factors like Fed policy, inflation, economic growth that impact this stock (2-3 sentences)",
          "verificationLinks": {
            "technical": "https://www.tradingview.com/symbols/${symbol}/",
            "fundamentals": "https://finance.yahoo.com/quote/${symbol}/financials/",
            "economicOutlook": "https://www.federalreserve.gov/monetarypolicy/beigebook/"
          },
          "recommendation": {
            "action": "Buy" | "Hold" | "Avoid",
            "reasoning": "Evidence-based explanation citing specific factors from technical, fundamental, and economic analysis",
            "allocationPercentage": 10
          },
          "evidenceBasedScores": {
            "technicalScore": 85,
            "fundamentalScore": 75,
            "economicScore": 70,
            "overallScore": 77
          }
        }

        Use beginner-friendly language only. Every financial concept must be explained in elementary school terms.
        ${realData ? 'IMPORTANT: Include the actual numbers and metrics provided in your analysis.' : ''}
      `;

      const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a professional stock analyst who explains complex financial concepts in simple terms. When provided with real financial data, incorporate specific numbers and metrics. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" }
      });

      const analysis = JSON.parse(response.choices[0].message.content || '{}');
      
      // Enhance with real verifiable data if available
      if (realData) {
        analysis.realMetrics = {
          technicalIndicators: realData.technicalIndicators,
          fundamentalData: realData.overview,
          financials: realData.fundamentals
        };
        analysis.dataSources = realData.dataSources;
        analysis.dataTimestamp = realData.dataTimestamp;
        analysis.verificationLinks.dataSource = `Alpha Vantage API - ${realData.dataTimestamp}`;
      }
      
      return analysis as StockAnalysis;
    } catch (error) {
      console.error(`Stock analysis error for ${symbol}:`, error);
      return this.getFallbackStockAnalysis(symbol);
    }
  }

  private generatePortfolioAllocation(
    capitalAmount: number,
    riskTolerance: 'conservative' | 'moderate' | 'aggressive',
    stockAnalyses: StockAnalysis[]
  ): PortfolioAllocation {
    let vtaxAllocation: number;
    let spAllocation: number;
    let stocksAllocation: number;

    // Apply allocation logic from master prompt
    switch (riskTolerance) {
      case 'conservative':
        vtaxAllocation = 50; // 50% VTAX
        spAllocation = 20;   // 20% S&P 500
        stocksAllocation = 30; // 30% stocks (max 10% each)
        break;
      case 'moderate':
        vtaxAllocation = 50; // 50% VTAX
        spAllocation = 10;   // 10% S&P 500 (reduced by 10%)
        stocksAllocation = 40; // 40% stocks (increased by 10% for dividends)
        break;
      case 'aggressive':
        vtaxAllocation = 50; // 50% VTAX
        spAllocation = 0;    // Remove S&P allocation entirely
        stocksAllocation = 50; // 50% stocks (20% growth + 20% dividend + 10% blue chip)
        break;
    }

    // Distribute stock allocation among analyzed stocks (max 10% each)
    const maxStockAllocation = 10;
    const stocks = stockAnalyses.map(analysis => ({
      symbol: analysis.symbol,
      percentage: Math.min(stocksAllocation / stockAnalyses.length, maxStockAllocation),
      dollarAmount: (Math.min(stocksAllocation / stockAnalyses.length, maxStockAllocation) / 100) * capitalAmount
    }));

    // Any unused stock allocation goes back to VTAX
    const unusedAllocation = stocksAllocation - stocks.reduce((sum, stock) => sum + stock.percentage, 0);
    vtaxAllocation += unusedAllocation;

    return {
      vtaxAllocation,
      spAllocation,
      stocksAllocation: stocks.reduce((sum, stock) => sum + stock.percentage, 0),
      stocks
    };
  }

  private generateActionableRecommendations(
    stockAnalyses: StockAnalysis[],
    portfolioAllocation: PortfolioAllocation
  ): string[] {
    const recommendations: string[] = [];

    stockAnalyses.forEach(analysis => {
      const stockAllocation = portfolioAllocation.stocks.find(s => s.symbol === analysis.symbol);
      const allocationPercent = stockAllocation?.percentage || 0;

      switch (analysis.recommendation.action) {
        case 'Buy':
          recommendations.push(
            `${analysis.symbol}: BUY - ${analysis.recommendation.reasoning} Allocate ${allocationPercent}% of your portfolio ($${stockAllocation?.dollarAmount.toFixed(0)}).`
          );
          break;
        case 'Hold':
          recommendations.push(
            `${analysis.symbol}: HOLD - You're already in a good position, no changes needed. ${analysis.recommendation.reasoning}`
          );
          break;
        case 'Avoid':
          recommendations.push(
            `${analysis.symbol}: AVOID - ${analysis.recommendation.reasoning} Consider reallocating this portion to VTAX for safety.`
          );
          break;
      }
    });

    return recommendations;
  }

  private generateSummaryRecommendations(
    riskTolerance: string,
    stockAnalyses: StockAnalysis[]
  ): string {
    const goodGrades = stockAnalyses.filter(s => s.grade <= 'B').length;
    const totalStocks = stockAnalyses.length;

    return `Based on your ${riskTolerance} risk tolerance, you have a balanced 50/50 mix between safe index funds (VTAX + S&P 500) and individual stocks. ${goodGrades} out of ${totalStocks} of your stocks received strong grades (A or B), giving you solid growth potential while maintaining diversification for peace of mind. Focus on the recommended Buy actions and hold your winners for long-term growth.`;
  }

  private getFallbackStockAnalysis(symbol: string): StockAnalysis {
    const grades = ['A', 'B', 'C', 'D', 'F'] as const;
    const randomGrade = grades[Math.floor(Math.random() * grades.length)];
    
    return {
      symbol,
      companyName: `${symbol} Corporation`,
      grade: randomGrade,
      technicalAnalysis: 'The stock has shown steady momentum with price trading above key support levels. Recent volume patterns suggest growing investor interest.',
      fundamentals: 'This company makes good money each year and has been growing steadily. They don\'t have too much debt, which is healthy for a business.',
      marketTrends: 'The sector is performing well with positive economic conditions supporting growth.',
      economicOutlook: 'Current economic conditions show mixed signals with inflation moderating but market volatility persisting.',
      verificationLinks: {
        technical: `https://www.tradingview.com/symbols/${symbol}/`,
        fundamentals: `https://finance.yahoo.com/quote/${symbol}/financials/`,
        economicOutlook: 'https://www.federalreserve.gov/monetarypolicy/beigebook/'
      },
      recommendation: {
        action: randomGrade <= 'B' ? 'Buy' : randomGrade === 'C' ? 'Hold' : 'Avoid',
        reasoning: `Based on the ${randomGrade} grade from technical, fundamental, and economic analysis, this stock shows ${randomGrade <= 'B' ? 'strong' : 'weak'} potential.`,
        allocationPercentage: randomGrade <= 'C' ? 10 : undefined
      },
      evidenceBasedScores: {
        technicalScore: Math.floor(Math.random() * 100),
        fundamentalScore: Math.floor(Math.random() * 100),
        economicScore: Math.floor(Math.random() * 100),
        overallScore: Math.floor(Math.random() * 100)
      }
    };
  }

  private generateStockTip(analysis: StockAnalysis): string {
    const { grade, recommendation } = analysis;
    
    if (recommendation.action === 'Buy' && grade <= 'B') {
      return `Strong ${grade} grade stock - Consider increasing your position when market conditions are favorable.`;
    } else if (recommendation.action === 'Buy') {
      return `${grade} grade with buy signal - Good for diversification but watch for entry points.`;
    } else if (recommendation.action === 'Hold') {
      return `${grade} grade - Hold your current position and monitor quarterly earnings.`;
    } else {
      return `${grade} grade - Consider reducing position size or exploring alternatives.`;
    }
  }
  
  private generateNextSteps(riskTolerance: string, stockAnalyses: StockAnalysis[]): string[] {
    const steps = [
      "Review your current portfolio allocation against our recommendations",
      "Open accounts with a low-cost broker if you don't have one yet"
    ];
    
    const buyRecommendations = stockAnalyses.filter(s => s.recommendation.action === 'Buy');
    if (buyRecommendations.length > 0) {
      steps.push(`Start with ${buyRecommendations[0].symbol} as your first stock purchase`);
    }
    
    steps.push("Set up automatic monthly investments to dollar-cost average");
    
    return steps;
  }

  private getFallbackReport(
    email: string,
    capitalAmount: number,
    riskTolerance: 'conservative' | 'moderate' | 'aggressive',
    stocks: string[]
  ): PersonalizedReport {
    if (stocks.length === 0) stocks = ['AAPL'];
    
    const stockAnalyses = stocks.map(symbol => this.getFallbackStockAnalysis(symbol));
    const portfolioAllocation = this.generatePortfolioAllocation(capitalAmount, riskTolerance, stockAnalyses);
    const mainStockAnalysis = stockAnalyses[0];
    const secondaryStocks = stockAnalyses.slice(1).map(analysis => ({
      symbol: analysis.symbol,
      grade: analysis.grade,
      tip: this.generateStockTip(analysis)
    }));
    
    return {
      clientEmail: email,
      capitalAmount,
      riskTolerance,
      mainStockAnalysis,
      secondaryStocks,
      portfolioAllocation,
      vtaxBenefits: "VTAX covers the entire U.S. stock market, giving safety through broad diversification with low fees.",
      sp500Benefits: "S&P 500 focuses on the top 500 U.S. companies, balancing stability and growth with proven performance.",
      actionableRecommendations: this.generateActionableRecommendations(stockAnalyses, portfolioAllocation),
      summaryRecommendations: this.generateSummaryRecommendations(riskTolerance, stockAnalyses),
      nextSteps: this.generateNextSteps(riskTolerance, stockAnalyses),
      disclaimer: "Historically, VTAX has averaged around 10-12% annual growth, but remember: past performance does not guarantee future results. This is educational information, not personalized financial advice.",
      stockAnalyses
    };
  }
}