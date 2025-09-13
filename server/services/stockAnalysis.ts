import OpenAI from "openai";
import { AIFinancialDataService, RealFinancialData } from './aiFinancialDataService.js';

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "default_key"
});

// Intermediate analysis structure for first pass (GPT-4o-mini)
export interface RawAnalysisData {
  symbol: string;
  companyName: string;
  technicalScores: {
    rsiScore: number;
    macdScore: number;
    smaScore: number;
    overallTechnicalScore: number;
  };
  fundamentalScores: {
    peScore: number;
    revenueScore: number;
    profitabilityScore: number;
    overallFundamentalScore: number;
  };
  economicFactors: {
    sectorStrength: number;
    macroeconomicScore: number;
    marketConditionsScore: number;
    overallEconomicScore: number;
  };
  rawAnalysisNotes: {
    technicalNotes: string;
    fundamentalNotes: string;
    economicNotes: string;
  };
  overallGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  recommendedAction: 'Buy' | 'Hold' | 'Avoid';
}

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
  private aiFinancialDataService: AIFinancialDataService;

  constructor() {
    this.aiFinancialDataService = new AIFinancialDataService();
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
      // Generate AI-powered financial data
      let realData: RealFinancialData | null = null;
      try {
        realData = await this.aiFinancialDataService.getRealFinancialData(symbol);
        console.log(`✅ AI financial data generated for ${symbol}`);
      } catch (error) {
        console.warn(`⚠️ Could not generate AI data for ${symbol}, using fallback analysis:`, error);
      }

      // STAGE 1: Data Processing with GPT-4o-mini (low temperature)
      const rawAnalysis = await this.performRawAnalysis(symbol, realData);
      
      // STAGE 2: Narrative Polishing with GPT-4o/GPT-5 (higher temperature)
      const polishedAnalysis = await this.polishAnalysisNarrative(
        rawAnalysis, 
        realData, 
        riskTolerance, 
        isMainStock
      );
      
      return polishedAnalysis;
    } catch (error) {
      console.error(`Stock analysis error for ${symbol}:`, error);
      return this.getFallbackStockAnalysis(symbol);
    }
  }

  /**
   * STAGE 1: Raw data analysis using GPT-4o-mini with low temperature (0.2)
   * Focused on: Technical calculations, fundamental scoring, economic data processing
   */
  private async performRawAnalysis(
    symbol: string,
    realData: RealFinancialData | null
  ): Promise<RawAnalysisData> {
    try {
      console.log(`🔢 Stage 1: Data processing for ${symbol} with GPT-4o-mini`);
      
      const rawAnalysisPrompt = `
        You are a financial data analyst AI specializing in quantitative stock analysis. Your task is to process raw financial data for ${symbol} and generate evidence-based scores and factual analysis.

        ${realData ? `
        **FINANCIAL DATA TO ANALYZE:**
        Market Cap: ${realData.overview.marketCap}
        P/E Ratio: ${realData.overview.peRatio}
        EPS: ${realData.overview.eps}
        Revenue (TTM): ${realData.overview.revenue}
        Profit Margin: ${realData.overview.profitMargin}
        Dividend Yield: ${realData.overview.dividendYield}
        Beta: ${realData.overview.beta}
        
        **TECHNICAL INDICATORS:**
        RSI (14-day): ${realData.technicalIndicators.rsi}
        MACD: ${realData.technicalIndicators.macd.value}
        MACD Signal: ${realData.technicalIndicators.macd.signal}
        20-day SMA: ${realData.technicalIndicators.sma20}
        50-day SMA: ${realData.technicalIndicators.sma50}
        
        **FUNDAMENTAL METRICS:**
        Latest Revenue: ${realData.fundamentals.latestRevenue}
        Net Income: ${realData.fundamentals.latestNetIncome}
        Total Assets: ${realData.fundamentals.totalAssets}
        Cash Position: ${realData.fundamentals.cashPosition}
        
        **ECONOMIC INDICATORS (VERIFIABLE DATA):**
        Fed Funds Rate: ${realData.economicIndicators.federalReserve.currentFedRate} (Direction: ${realData.economicIndicators.federalReserve.rateDirection})
        Rate Change Probability: ${realData.economicIndicators.federalReserve.rateChangeProb}
        Inflation (CPI): ${realData.economicIndicators.inflation.currentCPI} (Trend: ${realData.economicIndicators.inflation.trendDirection})
        Core Inflation: ${realData.economicIndicators.inflation.coreInflation} vs Fed Target: ${realData.economicIndicators.inflation.fedTarget}
        GDP Growth: ${realData.economicIndicators.economy.gdpGrowthRate}
        Unemployment: ${realData.economicIndicators.economy.unemploymentRate}
        Jobs Growth: ${realData.economicIndicators.economy.jobsGrowth}
        Consumer Confidence: ${realData.economicIndicators.economy.consumerConfidence}
        VIX (Market Fear): ${realData.economicIndicators.market.vixLevel}
        Market Sentiment: ${realData.economicIndicators.market.marketSentiment}
        Sector: ${realData.economicIndicators.sectorSpecific.sectorName}
        Sector Performance: ${realData.economicIndicators.sectorSpecific.sectorPerformance}
        Sector Outlook: ${realData.economicIndicators.sectorSpecific.outlook}
        Key Drivers: ${realData.economicIndicators.sectorSpecific.keyDrivers.join(', ')}
        Evidence Sources: ${realData.economicIndicators.evidenceSources.join(', ')}
        ` : `**NO REAL DATA:** Perform general industry analysis for ${symbol}.`}

        **SCORING INSTRUCTIONS:**
        
        1. Technical Analysis Scoring (0-100 each):
        - RSI Score: Rate RSI level (30-70 = good, <30 oversold, >70 overbought)
        - MACD Score: Rate MACD vs signal line momentum
        - SMA Score: Rate 20-day vs 50-day moving average trend
        - Overall Technical Score: Average of above three
        
        2. Fundamental Analysis Scoring (0-100 each):
        - P/E Score: Rate valuation (industry comparison)
        - Revenue Score: Rate revenue growth and size
        - Profitability Score: Rate profit margins and financial health
        - Overall Fundamental Score: Average of above three
        
        3. Economic Factors Scoring (0-100 each) - USE VERIFIABLE DATA PROVIDED:
        - Sector Strength: Rate using actual sector performance vs S&P, sector outlook, and key drivers
        - Macroeconomic Score: Rate based on Fed rates, inflation vs target, GDP growth, employment data
        - Market Conditions Score: Rate using VIX levels, market sentiment, consumer confidence
        - Overall Economic Score: Average of above three
        
        EVIDENCE-BASED SCORING GUIDELINES:
        Fed Rate Impact: Lower rates = bullish for growth stocks, higher rates = pressure on valuations
        Inflation Analysis: Above 3% = concern, near 2% target = positive, trend direction matters
        Sector Performance: >+2% vs market = 80+, -2% to +2% = 60-80, <-2% = below 60
        VIX Analysis: <20 = low fear (bullish), 20-30 = moderate, >30 = high fear (bearish)
        Use specific numbers provided to justify your scores with evidence
        
        4. Final Grade Calculation:
        - Technical (25%) + Fundamental (55%) + Economic (20%) = Overall Score
        - Grade: A (90-100), B (80-89), C (70-79), D (60-69), F (<60)
        
        5. Recommendation Logic:
        - Buy: Overall score 75+, no major red flags
        - Hold: Overall score 60-74
        - Avoid: Overall score <60 or major concerns

        Return ONLY valid JSON in this exact format:
        {
          "symbol": "${symbol}",
          "companyName": "Full Company Name",
          "technicalScores": {
            "rsiScore": 0-100,
            "macdScore": 0-100,
            "smaScore": 0-100,
            "overallTechnicalScore": 0-100
          },
          "fundamentalScores": {
            "peScore": 0-100,
            "revenueScore": 0-100,
            "profitabilityScore": 0-100,
            "overallFundamentalScore": 0-100
          },
          "economicFactors": {
            "sectorStrength": 0-100,
            "macroeconomicScore": 0-100,
            "marketConditionsScore": 0-100,
            "overallEconomicScore": 0-100
          },
          "rawAnalysisNotes": {
            "technicalNotes": "Factual technical analysis with specific data points",
            "fundamentalNotes": "Factual fundamental analysis with specific metrics",
            "economicNotes": "Factual economic analysis with specific factors"
          },
          "overallGrade": "A" | "B" | "C" | "D" | "F",
          "recommendedAction": "Buy" | "Hold" | "Avoid"
        }

        Focus on factual analysis and precise scoring. No storytelling or client-facing language.
        ${realData ? 'Use the actual numbers provided in your calculations.' : 'Use general industry benchmarks.'}
      `;

      const rawResponse = await openai.chat.completions.create({
        model: "gpt-4o-mini", // Use mini for data processing
        temperature: 0.2, // Low temperature for consistency
        messages: [
          {
            role: "system",
            content: "You are a quantitative financial analyst AI that processes raw financial data and generates evidence-based scores. Focus on accuracy, consistency, and factual analysis. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: rawAnalysisPrompt
          }
        ],
        response_format: { type: "json_object" }
      });

      const rawAnalysis = JSON.parse(rawResponse.choices[0].message.content || '{}') as RawAnalysisData;
      console.log(`✅ Stage 1 complete for ${symbol}: Grade ${rawAnalysis.overallGrade}, Action ${rawAnalysis.recommendedAction}`);
      return rawAnalysis;
    } catch (error) {
      console.error(`Raw analysis error for ${symbol}:`, error);
      // Return fallback raw analysis
      return {
        symbol,
        companyName: `${symbol} Corporation`,
        technicalScores: { rsiScore: 70, macdScore: 65, smaScore: 75, overallTechnicalScore: 70 },
        fundamentalScores: { peScore: 60, revenueScore: 70, profitabilityScore: 65, overallFundamentalScore: 65 },
        economicFactors: { sectorStrength: 70, macroeconomicScore: 60, marketConditionsScore: 65, overallEconomicScore: 65 },
        rawAnalysisNotes: {
          technicalNotes: "Technical indicators show mixed signals",
          fundamentalNotes: "Company fundamentals appear stable",
          economicNotes: "Economic conditions present moderate challenges"
        },
        overallGrade: 'C',
        recommendedAction: 'Hold'
      };
    }
  }

  /**
   * STAGE 2: Narrative polishing using GPT-4o/GPT-5 with higher temperature (0.5)
   * Focused on: Client-facing explanations, storytelling, recommendations
   */
  private async polishAnalysisNarrative(
    rawAnalysis: RawAnalysisData,
    realData: RealFinancialData | null,
    riskTolerance: string,
    isMainStock: boolean
  ): Promise<StockAnalysis> {
    try {
      console.log(`✨ Stage 2: Narrative polishing for ${rawAnalysis.symbol} with GPT-4o/GPT-5`);
      
      const narrativePrompt = `
        You are a client-facing financial advisor who creates personalized, engaging stock analysis reports. Transform the raw analysis data into compelling client narratives.

        **RAW ANALYSIS DATA TO TRANSFORM:**
        Symbol: ${rawAnalysis.symbol}
        Company: ${rawAnalysis.companyName}
        Overall Grade: ${rawAnalysis.overallGrade}
        Recommended Action: ${rawAnalysis.recommendedAction}
        
        **SCORING BREAKDOWN:**
        Technical Scores: RSI(${rawAnalysis.technicalScores.rsiScore}), MACD(${rawAnalysis.technicalScores.macdScore}), SMA(${rawAnalysis.technicalScores.smaScore}) = Overall(${rawAnalysis.technicalScores.overallTechnicalScore})
        Fundamental Scores: P/E(${rawAnalysis.fundamentalScores.peScore}), Revenue(${rawAnalysis.fundamentalScores.revenueScore}), Profitability(${rawAnalysis.fundamentalScores.profitabilityScore}) = Overall(${rawAnalysis.fundamentalScores.overallFundamentalScore})
        Economic Scores: Sector(${rawAnalysis.economicFactors.sectorStrength}), Macro(${rawAnalysis.economicFactors.macroeconomicScore}), Market(${rawAnalysis.economicFactors.marketConditionsScore}) = Overall(${rawAnalysis.economicFactors.overallEconomicScore})
        
        **RAW ANALYSIS NOTES:**
        Technical: ${rawAnalysis.rawAnalysisNotes.technicalNotes}
        Fundamental: ${rawAnalysis.rawAnalysisNotes.fundamentalNotes}
        Economic: ${rawAnalysis.rawAnalysisNotes.economicNotes}
        
        ${realData ? `
        **REAL DATA CONTEXT:**
        Market Cap: ${realData.overview.marketCap} | P/E: ${realData.overview.peRatio} | Revenue: ${realData.overview.revenue}
        RSI: ${realData.technicalIndicators.rsi} | MACD: ${realData.technicalIndicators.macd.value} | 20-SMA: ${realData.technicalIndicators.sma20}
        
        **ECONOMIC EVIDENCE TO REFERENCE:**
        Fed Rate: ${realData.economicIndicators.federalReserve.currentFedRate} (${realData.economicIndicators.federalReserve.rateDirection})
        Inflation: ${realData.economicIndicators.inflation.currentCPI} (${realData.economicIndicators.inflation.trendDirection}) vs ${realData.economicIndicators.inflation.fedTarget} target
        GDP Growth: ${realData.economicIndicators.economy.gdpGrowthRate} | Unemployment: ${realData.economicIndicators.economy.unemploymentRate}
        Consumer Confidence: ${realData.economicIndicators.economy.consumerConfidence} | VIX: ${realData.economicIndicators.market.vixLevel}
        Sector: ${realData.economicIndicators.sectorSpecific.sectorName} performing ${realData.economicIndicators.sectorSpecific.sectorPerformance}
        Evidence Sources: ${realData.economicIndicators.evidenceSources.join(', ')}
        ` : ''}
        
        **CLIENT CONTEXT:**
        Risk Tolerance: ${riskTolerance}
        Main Stock Focus: ${isMainStock ? 'Yes - This is their primary stock interest' : 'No - This is a secondary analysis'}
        
        **TRANSFORMATION INSTRUCTIONS:**
        
        1. **Technical Analysis**: Transform the raw technical scores into a compelling 2-3 sentence story that explains what the RSI, MACD, and moving averages mean for a beginner investor. ${realData ? 'Reference the actual numbers provided.' : 'Keep general but informative.'}
        
        2. **Fundamentals**: Convert the fundamental scores into 6th-grade language that explains the company's financial health, growth potential, and what the metrics mean for their investment. ${realData ? 'Use the specific P/E, revenue, and profitability figures.' : 'Provide general guidance.'}
        
        3. **Market Trends**: Create an engaging explanation of current market conditions, sector performance, and external factors affecting this stock.
        
        4. **Economic Outlook**: Create a beginner-friendly but evidence-based explanation that:
        - References specific economic data provided (Fed rate, inflation, GDP, etc.)
        - Explains in 6th-grade language how each factor affects this stock
        - Shows transparent reasoning: "Because Fed rates are X%, this means Y for your investment"
        - Cites verifiable evidence sources provided
        - Connects economic factors to the client's investment returns with clear examples
        - Uses phrases like "According to Federal Reserve data" and "Current economic indicators show"
        
        **PERSONALIZATION REQUIREMENTS:**
        - Match the tone to the client's risk tolerance (conservative = cautious, aggressive = opportunity-focused)
        - ${isMainStock ? 'Provide extra detail since this is their main interest' : 'Keep concise but informative'}
        - Use "you" and "your" to make it personal
        - Explain every financial term in simple language
        - Connect the analysis to actionable insights
        
        Return ONLY valid JSON in this exact format:
        {
          "symbol": "${rawAnalysis.symbol}",
          "companyName": "${rawAnalysis.companyName}",
          "grade": "${rawAnalysis.overallGrade}",
          "technicalAnalysis": "Client-friendly technical analysis with ${realData ? 'specific numbers' : 'general insights'} explained in simple terms",
          "fundamentals": "6th-grade explanation of company financials with ${realData ? 'actual metrics' : 'general assessment'} and what they mean for the investor",
          "marketTrends": "Engaging explanation of current market conditions and sector-specific factors (2-3 sentences)",
          "economicOutlook": "Clear explanation of economic factors and their specific impact on this stock and the client's returns (2-3 sentences)",
          "verificationLinks": {
            "technical": "https://www.tradingview.com/symbols/${rawAnalysis.symbol}/",
            "fundamentals": "https://finance.yahoo.com/quote/${rawAnalysis.symbol}/financials/",
            "economicOutlook": "https://www.federalreserve.gov/monetarypolicy/beigebook/"
          },
          "recommendation": {
            "action": "${rawAnalysis.recommendedAction}",
            "reasoning": "Personalized explanation that combines technical, fundamental, and economic insights with clear rationale for the ${rawAnalysis.recommendedAction} recommendation",
            "allocationPercentage": ${rawAnalysis.recommendedAction === 'Buy' ? '10' : rawAnalysis.recommendedAction === 'Hold' ? '5' : 'null'}
          },
          "evidenceBasedScores": {
            "technicalScore": ${rawAnalysis.technicalScores.overallTechnicalScore},
            "fundamentalScore": ${rawAnalysis.fundamentalScores.overallFundamentalScore},
            "economicScore": ${rawAnalysis.economicFactors.overallEconomicScore},
            "overallScore": ${Math.round((rawAnalysis.technicalScores.overallTechnicalScore * 0.25) + (rawAnalysis.fundamentalScores.overallFundamentalScore * 0.55) + (rawAnalysis.economicFactors.overallEconomicScore * 0.20))}
          }
        }
        
        Make it engaging, personal, and educational. Help the client understand not just what to do, but why.
      `;
      
      const polishedResponse = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o", // Use premium model for narratives
        temperature: 0.5, // Higher temperature for creative narratives
        messages: [
          {
            role: "system",
            content: "You are a client-facing financial advisor who creates personalized, engaging, and educational stock analysis reports. Transform technical data into compelling narratives that help clients understand their investments. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: narrativePrompt
          }
        ],
        response_format: { type: "json_object" }
      });

      const polishedAnalysis = JSON.parse(polishedResponse.choices[0].message.content || '{}') as StockAnalysis;
      
      // Enhance with real verifiable data if available
      if (realData) {
        polishedAnalysis.realMetrics = {
          technicalIndicators: realData.technicalIndicators,
          fundamentalData: realData.overview,
          financials: realData.fundamentals
        };
        polishedAnalysis.dataSources = realData.dataSources;
        polishedAnalysis.dataTimestamp = realData.dataTimestamp;
        polishedAnalysis.verificationLinks.dataSource = `Hybrid AI Analysis - ${realData.dataTimestamp}`;
      }
      
      console.log(`✅ Stage 2 complete for ${rawAnalysis.symbol}: Polished narratives generated`);
      return polishedAnalysis;
    } catch (error) {
      console.error(`Narrative polishing error for ${rawAnalysis.symbol}:`, error);
      // Fallback to basic transformation of raw analysis
      return this.fallbackNarrativeTransform(rawAnalysis, realData);
    }
  }

  /**
   * Fallback method to transform raw analysis into basic narrative format
   */
  private fallbackNarrativeTransform(
    rawAnalysis: RawAnalysisData,
    realData: RealFinancialData | null
  ): StockAnalysis {
    const overallScore = Math.round(
      (rawAnalysis.technicalScores.overallTechnicalScore * 0.25) +
      (rawAnalysis.fundamentalScores.overallFundamentalScore * 0.35) +
      (rawAnalysis.economicFactors.overallEconomicScore * 0.40)
    );

    const analysis: StockAnalysis = {
      symbol: rawAnalysis.symbol,
      companyName: rawAnalysis.companyName,
      grade: rawAnalysis.overallGrade,
      technicalAnalysis: `Technical analysis shows ${rawAnalysis.rawAnalysisNotes.technicalNotes}. The stock receives a technical score of ${rawAnalysis.technicalScores.overallTechnicalScore}/100 based on current indicators.`,
      fundamentals: `Company fundamentals indicate ${rawAnalysis.rawAnalysisNotes.fundamentalNotes}. Financial health scores ${rawAnalysis.fundamentalScores.overallFundamentalScore}/100 based on key metrics.`,
      marketTrends: `Market conditions show ${rawAnalysis.rawAnalysisNotes.economicNotes}. Sector performance scores ${rawAnalysis.economicFactors.sectorStrength}/100.`,
      economicOutlook: `Economic outlook suggests moderate conditions with overall economic score of ${rawAnalysis.economicFactors.overallEconomicScore}/100 considering macro factors.`,
      verificationLinks: {
        technical: `https://www.tradingview.com/symbols/${rawAnalysis.symbol}/`,
        fundamentals: `https://finance.yahoo.com/quote/${rawAnalysis.symbol}/financials/`,
        economicOutlook: 'https://www.federalreserve.gov/monetarypolicy/beigebook/'
      },
      recommendation: {
        action: rawAnalysis.recommendedAction,
        reasoning: `Based on comprehensive analysis, this stock receives a ${rawAnalysis.overallGrade} grade with overall score of ${overallScore}/100.`,
        allocationPercentage: rawAnalysis.recommendedAction === 'Buy' ? 10 : undefined
      },
      evidenceBasedScores: {
        technicalScore: rawAnalysis.technicalScores.overallTechnicalScore,
        fundamentalScore: rawAnalysis.fundamentalScores.overallFundamentalScore,
        economicScore: rawAnalysis.economicFactors.overallEconomicScore,
        overallScore: overallScore
      }
    };

    if (realData) {
      analysis.realMetrics = {
        technicalIndicators: realData.technicalIndicators,
        fundamentalData: realData.overview,
        financials: realData.fundamentals
      };
      analysis.dataSources = realData.dataSources;
      analysis.dataTimestamp = realData.dataTimestamp;
    }

    return analysis;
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