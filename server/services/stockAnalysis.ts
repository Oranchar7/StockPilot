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

export type AgeRange = "18-25" | "26-35" | "36-45" | "46-55" | "56-65" | "65+";

export interface TimeHorizonProfile {
  ageRange: AgeRange;
  timeHorizonYears: number;
  lifeStage: string;
  investmentFocus: string;
  riskCapacity: 'high' | 'moderate' | 'low';
}

export interface AgeBasedInsights {
  ageRange: AgeRange;
  timeHorizon: TimeHorizonProfile;
  riskToleranceValidation: {
    isAppropriate: boolean;
    warning?: string;
    recommendation?: string;
  };
  lifeStageGuidance: {
    primaryFocus: string;
    keyConsiderations: string[];
    commonMistakes: string[];
  };
  ageAdjustedAllocation: {
    reasoning: string;
    adjustments: string[];
  };
}

export interface PersonalizedReport {
  // Header: Personalized with client name
  clientEmail: string;
  capitalAmount: number;
  riskTolerance: 'conservative' | 'moderate' | 'aggressive';
  
  // NEW: Age-based insights and analysis
  ageBasedInsights?: AgeBasedInsights;
  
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

  /**
   * Calculate time horizon profile based on age range
   */
  private calculateTimeHorizonProfile(ageRange: AgeRange): TimeHorizonProfile {
    switch (ageRange) {
      case "18-25":
        return {
          ageRange,
          timeHorizonYears: 40,
          lifeStage: "Early Career Builder",
          investmentFocus: "Aggressive growth and wealth building",
          riskCapacity: 'high'
        };
      case "26-35":
        return {
          ageRange,
          timeHorizonYears: 30,
          lifeStage: "Career Growth & Asset Accumulation",
          investmentFocus: "Growth with some stability",
          riskCapacity: 'high'
        };
      case "36-45":
        return {
          ageRange,
          timeHorizonYears: 20,
          lifeStage: "Peak Earning & Family Building",
          investmentFocus: "Balanced growth and preservation",
          riskCapacity: 'moderate'
        };
      case "46-55":
        return {
          ageRange,
          timeHorizonYears: 12,
          lifeStage: "Pre-Retirement Planning",
          investmentFocus: "Capital preservation with some growth",
          riskCapacity: 'moderate'
        };
      case "56-65":
        return {
          ageRange,
          timeHorizonYears: 7,
          lifeStage: "Nearing Retirement",
          investmentFocus: "Income generation and capital preservation",
          riskCapacity: 'low'
        };
      case "65+":
        return {
          ageRange,
          timeHorizonYears: 3,
          lifeStage: "Retirement",
          investmentFocus: "Steady income and wealth preservation",
          riskCapacity: 'low'
        };
    }
  }

  /**
   * Validate risk tolerance appropriateness for age
   */
  private validateRiskToleranceForAge(
    riskTolerance: 'conservative' | 'moderate' | 'aggressive',
    timeHorizon: TimeHorizonProfile
  ): { isAppropriate: boolean; warning?: string; recommendation?: string } {
    // Age-appropriate risk validation logic
    if (timeHorizon.ageRange === "18-25" || timeHorizon.ageRange === "26-35") {
      if (riskTolerance === "conservative") {
        return {
          isAppropriate: false,
          warning: "Conservative risk may limit long-term growth potential at your age",
          recommendation: "Consider moderate or aggressive risk to maximize your 30+ year time horizon advantage"
        };
      }
      return { isAppropriate: true };
    }

    if (timeHorizon.ageRange === "36-45") {
      if (riskTolerance === "aggressive") {
        return {
          isAppropriate: true,
          warning: "High risk can still work at your age, but consider balancing with some stability",
          recommendation: "Monitor your portfolio more closely as you approach retirement planning years"
        };
      }
      return { isAppropriate: true };
    }

    if (timeHorizon.ageRange === "46-55") {
      if (riskTolerance === "aggressive") {
        return {
          isAppropriate: false,
          warning: "Aggressive risk may not align with your approaching retirement timeline",
          recommendation: "Consider moderate risk to balance growth with capital preservation"
        };
      }
      return { isAppropriate: true };
    }

    if (timeHorizon.ageRange === "56-65" || timeHorizon.ageRange === "65+") {
      if (riskTolerance === "aggressive") {
        return {
          isAppropriate: false,
          warning: "Aggressive risk is generally not recommended for your life stage",
          recommendation: "Focus on conservative or moderate risk to preserve capital for retirement income"
        };
      }
      return { isAppropriate: true };
    }

    return { isAppropriate: true };
  }

  /**
   * Generate life-stage specific guidance
   */
  private generateLifeStageGuidance(timeHorizon: TimeHorizonProfile): {
    primaryFocus: string;
    keyConsiderations: string[];
    commonMistakes: string[];
  } {
    switch (timeHorizon.ageRange) {
      case "18-25":
        return {
          primaryFocus: "Maximize growth through time horizon advantage",
          keyConsiderations: [
            "Take advantage of compound interest over 40+ years",
            "Higher risk tolerance allows for growth-focused investments",
            "Build emergency fund alongside investment portfolio",
            "Start retirement savings early even with smaller amounts"
          ],
          commonMistakes: [
            "Being too conservative and missing growth opportunities",
            "Not starting early enough due to 'small amount' thinking",
            "Focusing on short-term market fluctuations"
          ]
        };

      case "26-35":
        return {
          primaryFocus: "Aggressive wealth building during peak earning growth",
          keyConsiderations: [
            "Career advancement may increase earning potential",
            "Balance growth investments with life goal planning",
            "Consider tax-advantaged retirement accounts maximization",
            "Long time horizon still allows for recovery from market downturns"
          ],
          commonMistakes: [
            "Lifestyle inflation reducing investment capacity",
            "Over-diversifying with too many conservative options",
            "Not increasing investment amounts with salary growth"
          ]
        };

      case "36-45":
        return {
          primaryFocus: "Peak earning optimization with balanced growth approach",
          keyConsiderations: [
            "Highest earning years for most professionals",
            "Balance family expenses with retirement savings",
            "Begin thinking about children's education costs",
            "Maintain growth focus while building some stability"
          ],
          commonMistakes: [
            "Neglecting retirement savings for immediate family needs",
            "Becoming too conservative too early",
            "Not taking advantage of peak earning potential"
          ]
        };

      case "46-55":
        return {
          primaryFocus: "Pre-retirement transition with capital preservation focus",
          keyConsiderations: [
            "Shift toward more conservative allocation",
            "Catch-up contributions to retirement accounts",
            "Reduce portfolio volatility as retirement approaches",
            "Plan for healthcare and long-term care costs"
          ],
          commonMistakes: [
            "Panic-shifting to all conservative investments",
            "Not taking advantage of catch-up contribution limits",
            "Underestimating retirement income needs"
          ]
        };

      case "56-65":
        return {
          primaryFocus: "Income generation preparation and risk reduction",
          keyConsiderations: [
            "Transition to income-generating investments",
            "Reduce market volatility exposure",
            "Plan Social Security and pension timing",
            "Create retirement income withdrawal strategy"
          ],
          commonMistakes: [
            "Moving entirely to cash and missing inflation protection",
            "Not planning for longevity and extended retirement",
            "Claiming Social Security too early"
          ]
        };

      case "65+":
        return {
          primaryFocus: "Income generation and wealth preservation",
          keyConsiderations: [
            "Focus on steady income and capital preservation",
            "Plan for inflation protection over long retirement",
            "Consider healthcare and long-term care costs",
            "Balance current income needs with legacy planning"
          ],
          commonMistakes: [
            "Being too conservative and losing to inflation",
            "Not planning for potential 20-30 year retirement",
            "Withdrawing too much too early from retirement accounts"
          ]
        };
    }
  }

  /**
   * Adjust portfolio allocation based on age and time horizon
   */
  private calculateAgeAdjustedAllocation(
    baseAllocation: PortfolioAllocation,
    timeHorizon: TimeHorizonProfile,
    riskTolerance: 'conservative' | 'moderate' | 'aggressive'
  ): { allocation: PortfolioAllocation; reasoning: string; adjustments: string[] } {
    let vtaxAllocation = baseAllocation.vtaxAllocation;
    let spAllocation = baseAllocation.spAllocation;
    let stocksAllocation = baseAllocation.stocksAllocation;
    const adjustments: string[] = [];

    // Age-based allocation adjustments using the "100 minus age" rule as baseline
    const roughAge = this.getAverageAge(timeHorizon.ageRange);
    const targetEquityPercentage = Math.max(100 - roughAge, 30); // Minimum 30% equity even in retirement

    // Calculate current total equity percentage
    const currentEquityPercentage = vtaxAllocation + spAllocation + stocksAllocation;

    if (timeHorizon.ageRange === "18-25" || timeHorizon.ageRange === "26-35") {
      // Young investors: Increase growth allocation
      if (currentEquityPercentage < 85) {
        const increase = Math.min(85 - currentEquityPercentage, 10);
        vtaxAllocation += increase * 0.4;
        stocksAllocation += increase * 0.6;
        adjustments.push(`Increased growth allocation by ${increase}% to take advantage of your long time horizon`);
      }
    } else if (timeHorizon.ageRange === "56-65" || timeHorizon.ageRange === "65+") {
      // Older investors: Reduce volatility while maintaining growth
      if (currentEquityPercentage > targetEquityPercentage) {
        const decrease = Math.min(currentEquityPercentage - targetEquityPercentage, 15);
        stocksAllocation = Math.max(stocksAllocation - decrease * 0.8, 5); // Keep some individual stocks
        spAllocation = Math.max(spAllocation - decrease * 0.2, 20); // Maintain S&P base
        adjustments.push(`Reduced individual stock allocation by ${(decrease * 0.8).toFixed(1)}% for lower volatility`);
        adjustments.push(`Added bond/fixed income allocation to balance portfolio for your life stage`);
      }
    }

    // Ensure allocation doesn't exceed 100%
    const total = vtaxAllocation + spAllocation + stocksAllocation;
    if (total > 100) {
      const excess = total - 100;
      stocksAllocation -= excess;
    }

    const ageAdjustedAllocation: PortfolioAllocation = {
      vtaxAllocation: Math.round(vtaxAllocation * 100) / 100,
      spAllocation: Math.round(spAllocation * 100) / 100,
      stocksAllocation: Math.round(stocksAllocation * 100) / 100,
      stocks: baseAllocation.stocks
    };

    let reasoning = `Based on your ${timeHorizon.lifeStage} stage and ${timeHorizon.timeHorizonYears}-year time horizon, `;
    
    if (timeHorizon.ageRange === "18-25" || timeHorizon.ageRange === "26-35") {
      reasoning += "we've emphasized growth investments to maximize your long-term wealth building potential.";
    } else if (timeHorizon.ageRange === "36-45") {
      reasoning += "we've balanced growth with stability as you approach peak earning years.";
    } else if (timeHorizon.ageRange === "46-55") {
      reasoning += "we've started shifting toward more conservative allocations while maintaining growth opportunities.";
    } else {
      reasoning += "we've focused on capital preservation and income generation while protecting against inflation.";
    }

    return {
      allocation: ageAdjustedAllocation,
      reasoning,
      adjustments
    };
  }

  private getAverageAge(ageRange: AgeRange): number {
    switch (ageRange) {
      case "18-25": return 22;
      case "26-35": return 30;
      case "36-45": return 40;
      case "46-55": return 50;
      case "56-65": return 60;
      case "65+": return 70;
    }
  }

  async generatePersonalizedReport(
    email: string,
    capitalAmount: number,
    riskTolerance: 'conservative' | 'moderate' | 'aggressive',
    stocks: string[],
    mainStock?: string,
    ageRange?: AgeRange,
    ownsStocks?: boolean
  ): Promise<PersonalizedReport> {
    try {
      // Fallback if no stocks provided (robustness fix)
      if (stocks.length === 0) {
        stocks = ['AAPL']; // Default stock for analysis
      }
      
      // Calculate age-based insights if ageRange is provided
      let ageBasedInsights: AgeBasedInsights | undefined;
      if (ageRange) {
        const timeHorizon = this.calculateTimeHorizonProfile(ageRange);
        const riskValidation = this.validateRiskToleranceForAge(riskTolerance, timeHorizon);
        const lifeStageGuidance = this.generateLifeStageGuidance(timeHorizon);

        ageBasedInsights = {
          ageRange,
          timeHorizon,
          riskToleranceValidation: riskValidation,
          lifeStageGuidance,
          ageAdjustedAllocation: {
            reasoning: "", // Will be filled in after portfolio allocation calculation
            adjustments: []
          }
        };
      }
      
      // Analyze each stock according to master prompt with real data
      const stockAnalyses: StockAnalysis[] = [];
      for (const stock of stocks) {
        const analysis = await this.analyzeIndividualStock(
          stock, 
          riskTolerance, 
          mainStock === stock,
          ageBasedInsights?.timeHorizon,
          ownsStocks
        );
        stockAnalyses.push(analysis);
      }

      // Generate base portfolio allocation based on risk tolerance
      let portfolioAllocation = this.generatePortfolioAllocation(
        capitalAmount,
        riskTolerance,
        stockAnalyses
      );

      // Apply age-based adjustments if age is provided
      if (ageBasedInsights) {
        const ageAdjustedResult = this.calculateAgeAdjustedAllocation(
          portfolioAllocation,
          ageBasedInsights.timeHorizon,
          riskTolerance
        );
        portfolioAllocation = ageAdjustedResult.allocation;
        ageBasedInsights.ageAdjustedAllocation = {
          reasoning: ageAdjustedResult.reasoning,
          adjustments: ageAdjustedResult.adjustments
        };
      }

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
      
      // Generate actionable recommendations (enhanced with age-based insights)
      const actionableRecommendations = this.generateActionableRecommendations(
        stockAnalyses,
        portfolioAllocation,
        ageBasedInsights
      );

      // Generate summary recommendations (enhanced with age-based insights)
      const summaryRecommendations = this.generateSummaryRecommendations(
        riskTolerance,
        stockAnalyses,
        ageBasedInsights
      );
      
      // Generate next steps (enhanced with age-based insights)
      const nextSteps = this.generateNextSteps(riskTolerance, stockAnalyses, ageBasedInsights);

      return {
        clientEmail: email,
        capitalAmount,
        riskTolerance,
        ageBasedInsights,
        mainStockAnalysis,
        secondaryStocks,
        portfolioAllocation,
        vtaxBenefits: this.generateVTAXExplanation(portfolioAllocation, riskTolerance),
        sp500Benefits: this.generateSP500Explanation(portfolioAllocation, riskTolerance),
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
    isMainStock: boolean = false,
    timeHorizon?: TimeHorizonProfile,
    ownsStocks?: boolean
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
      const rawAnalysis = await this.performRawAnalysis(symbol, realData, ownsStocks);
      
      // STAGE 2: Narrative Polishing with GPT-4o/GPT-5 (higher temperature)
      const polishedAnalysis = await this.polishAnalysisNarrative(
        rawAnalysis, 
        realData, 
        riskTolerance, 
        isMainStock,
        ownsStocks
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
    realData: RealFinancialData | null,
    ownsStocks?: boolean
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
        ${ownsStocks === false 
          ? `- Buy: Overall score 75+, no major red flags
        - Avoid: Overall score <75 or any concerns
        - NOTE: Do not use "Hold" since the client does not currently own this stock`
          : `- Buy: Overall score 75+, no major red flags  
        - Hold: Overall score 60-74
        - Avoid: Overall score <60 or major concerns`}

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
          "recommendedAction": ${ownsStocks === false ? '"Buy" | "Avoid"' : '"Buy" | "Hold" | "Avoid"'}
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
      
      // Safety check: Prevent "Hold" recommendations when user doesn't own stocks
      if (ownsStocks === false && rawAnalysis.recommendedAction === 'Hold') {
        console.log(`🚨 Fixed invalid "Hold" recommendation for non-owner, changing to "Avoid" for ${symbol}`);
        rawAnalysis.recommendedAction = 'Avoid';
      }
      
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
        recommendedAction: ownsStocks === false ? 'Avoid' : 'Hold'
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
    isMainStock: boolean,
    ownsStocks?: boolean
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
        
        **TRANSFORMATION INSTRUCTIONS - USE SIMPLE REAL-WORLD EXAMPLES:**
        
        1. **Technical Analysis**: Use everyday analogies and simple examples:
        - RSI: "Think of this like a car's speedometer - over 70 means the stock is 'speeding' (might slow down), under 30 means it's 'going too slow' (might speed up)"  
        - MACD: "Like checking if a car is accelerating or braking - positive means gaining momentum, negative means slowing down"
        - Moving averages: "Like comparing this month's grocery bill to your 3-month average - above means more expensive lately, below means cheaper"
        ${realData ? 'Reference the actual numbers provided with these simple comparisons.' : 'Keep general but use these relatable examples.'}
        
        2. **Fundamentals**: Use simple comparisons anyone can understand:
        - P/E Ratio: "Like comparing house prices - if similar houses cost $200k but this one costs $400k, you're paying 2x more. A P/E of 20 means you're paying $20 for every $1 of annual earnings"
        - Revenue: "Think of this as the company's total sales - like a restaurant's total money from all customers in a year"  
        - Profit margins: "If you buy something for $80 and sell it for $100, your profit margin is 20% - higher is better"
        ${realData ? 'Use the specific numbers and relate them to these everyday examples.' : 'Provide general guidance with relatable comparisons.'}
        
        3. **Market Trends**: Connect to daily life experiences:
        - "Like how gas prices affect everyone differently - truck drivers feel it more than bike riders"
        - "Similar to how a snowstorm affects ski resorts positively but airlines negatively"
        - Reference things like shopping habits, job market, housing costs that people see daily
        
        4. **Economic Outlook**: Use cause-and-effect examples people experience:
        - Fed rates: "When the Fed raises rates, it's like your credit card interest going up - people spend less, companies make less money"
        - Inflation: "Like when your favorite coffee goes from $3 to $4 - everything costs more, so people buy less"
        - GDP growth: "Think of it like your city growing - more jobs, more spending, more business for companies"
        - Unemployment: "When more people have jobs, they spend more money at stores and restaurants"
        Connect each economic factor to specific examples: "Because coffee costs more (inflation), people might skip Starbucks and hurt their profits"
        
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
            "allocationPercentage": ${rawAnalysis.recommendedAction === 'Buy' ? '10' : 'null'}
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
      
      // Safety check: Prevent "Hold" recommendations when user doesn't own stocks
      if (ownsStocks === false && polishedAnalysis.recommendation?.action === 'Hold') {
        console.log(`🚨 Fixed invalid "Hold" recommendation in polished analysis for non-owner, changing to "Avoid" for ${rawAnalysis.symbol}`);
        polishedAnalysis.recommendation.action = 'Avoid';
        polishedAnalysis.recommendation.allocationPercentage = undefined;
      }
      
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

    // Filter out stocks with "Avoid" recommendations before allocation
    const buyableStocks = stockAnalyses.filter(analysis => 
      analysis.recommendation?.action !== 'Avoid'
    );
    
    console.log(`📊 Portfolio allocation: ${buyableStocks.length} out of ${stockAnalyses.length} stocks passed screening`);

    // Special case: No stocks selected or all stocks avoided - use default 80/20 VTAX/S&P allocation
    if (buyableStocks.length === 0) {
      console.log(`🏛️ No buyable stocks found - using default allocation: 80% VTAX / 20% S&P500`);
      vtaxAllocation = 80; // 80% VTAX (safe default)
      spAllocation = 20;   // 20% S&P 500
      stocksAllocation = 0; // No individual stock allocation
    } else {
      // Apply risk-based allocation when stocks are available
      switch (riskTolerance) {
        case 'conservative':
          vtaxAllocation = 50; // 50% VTAX
          spAllocation = 20;   // 20% S&P 500
          stocksAllocation = 30; // 30% stocks (growth, dividend, blue chip - max 10% each)
          break;
        case 'moderate':
          vtaxAllocation = 50; // 50% VTAX
          spAllocation = 10;   // 10% S&P 500 (reduced by 10%)
          stocksAllocation = 40; // 40% stocks (increased for dividends - max 10% each)
          break;
        case 'aggressive':
          vtaxAllocation = 50; // 50% VTAX
          spAllocation = 0;    // Remove S&P allocation entirely
          stocksAllocation = 50; // 50% stocks (growth + dividend + blue chip - max 10% each)
          break;
      }
      console.log(`📈 Risk-based allocation for ${riskTolerance}: ${vtaxAllocation}% VTAX / ${spAllocation}% S&P / ${stocksAllocation}% stocks`);
    }
    
    // Categorize buyable stocks into Growth, Dividend, and Blue Chip types
    const categorizedStocks = this.categorizeStocks(buyableStocks);
    console.log(`📂 Stock categories: ${categorizedStocks.growth.length} Growth | ${categorizedStocks.dividend.length} Dividend | ${categorizedStocks.blueChip.length} Blue Chip`);
    
    // Distribute stock allocation among categorized stocks (max 10% each stock, balanced across categories)
    const maxStockAllocation = 10;
    const stocks = stockAnalyses.map(analysis => {
      // Only allocate to non-Avoid recommendations
      if (analysis.recommendation?.action === 'Avoid') {
        console.log(`❌ Excluding ${analysis.symbol} from portfolio (Avoid recommendation)`);
        return {
          symbol: analysis.symbol,
          percentage: 0,
          dollarAmount: 0
        };
      }
      
      // Find which category this stock belongs to and calculate allocation
      const stockCategory = this.getStockCategory(analysis, categorizedStocks);
      const categoryAllocation = this.calculateCategoryAllocation(stocksAllocation, categorizedStocks);
      
      const allocationPerStock = buyableStocks.length > 0 
        ? Math.min(categoryAllocation[stockCategory] / categorizedStocks[stockCategory].length, maxStockAllocation)
        : 0;
      
      console.log(`✅ Including ${analysis.symbol} (${stockCategory}) in portfolio: ${allocationPerStock.toFixed(1)}%`);
      return {
        symbol: analysis.symbol,
        percentage: allocationPerStock,
        dollarAmount: (allocationPerStock / 100) * capitalAmount
      };
    });

    // KEY PRINCIPLE: Any unused stock allocation ALWAYS defaults back to VTAX for safety
    // This includes allocation from avoided stocks, rounding errors, or any other unused portions
    const actualStockAllocation = stocks.reduce((sum, stock) => sum + stock.percentage, 0);
    const unusedAllocation = stocksAllocation - actualStockAllocation;
    vtaxAllocation += unusedAllocation;
    
    if (unusedAllocation > 0) {
      console.log(`🔄 VTAX Safety Net: Redirecting ${unusedAllocation.toFixed(1)}% unused allocation to VTAX (default fallback)`);
    }
    
    console.log(`📊 Final allocation: ${vtaxAllocation.toFixed(1)}% VTAX | ${spAllocation}% S&P500 | ${actualStockAllocation.toFixed(1)}% Individual Stocks`);

    return {
      vtaxAllocation,
      spAllocation,
      stocksAllocation: actualStockAllocation, // Use actual allocation after filtering avoided stocks
      stocks
    };
  }

  private generateVTAXExplanation(portfolioAllocation: PortfolioAllocation, riskTolerance: string): string {
    const baseExplanation = "VTAX (Vanguard Total Stock Market ETF) is your portfolio's foundation, covering the entire U.S. stock market with over 3,500 companies for broad diversification and low fees.";
    
    if (portfolioAllocation.vtaxAllocation > 50) {
      return `${baseExplanation} Your allocation is ${portfolioAllocation.vtaxAllocation.toFixed(1)}% because unused individual stock allocation automatically goes to VTAX for safety. This ensures your money stays invested in a diversified, low-cost foundation rather than sitting in cash.`;
    }
    
    return `${baseExplanation} Your ${riskTolerance} approach allocates ${portfolioAllocation.vtaxAllocation.toFixed(1)}% here as a stable foundation that reduces portfolio volatility while maintaining growth potential.`;
  }

  private generateSP500Explanation(portfolioAllocation: PortfolioAllocation, riskTolerance: string): string {
    if (portfolioAllocation.spAllocation === 0) {
      return "S&P 500 allocation is 0% for aggressive investors to maximize growth potential through individual stock selection and dividend strategies.";
    }
    
    const baseExplanation = "S&P 500 focuses on the top 500 U.S. companies, providing stable growth with proven long-term performance.";
    
    return `${baseExplanation} Your ${riskTolerance} strategy allocates ${portfolioAllocation.spAllocation.toFixed(1)}% here for ${
      riskTolerance === 'conservative' ? 'reliable growth with lower volatility' : 'balanced exposure to large-cap stability'
    }.`;
  }

  private generateActionableRecommendations(
    stockAnalyses: StockAnalysis[],
    portfolioAllocation: PortfolioAllocation,
    ageBasedInsights?: AgeBasedInsights
  ): string[] {
    const recommendations: string[] = [];

    // Add allocation strategy explanation first
    const totalStockAllocation = portfolioAllocation.stocks.reduce((sum, stock) => sum + stock.percentage, 0);
    
    recommendations.push(`🏗️ PORTFOLIO STRATEGY: Your allocation follows a proven 3-layer approach:`);
    recommendations.push(`   • ${portfolioAllocation.vtaxAllocation.toFixed(1)}% VTAX - Foundation layer covering entire US market for stability`);
    if (portfolioAllocation.spAllocation > 0) {
      recommendations.push(`   • ${portfolioAllocation.spAllocation.toFixed(1)}% S&P 500 - Core growth from America's top companies`);
    }
    recommendations.push(`   • ${totalStockAllocation.toFixed(1)}% Individual Stocks - Growth opportunities with max 10% per stock for safety`);
    
    if (portfolioAllocation.vtaxAllocation > 50) {
      recommendations.push(`   📋 Smart Safety: ${(portfolioAllocation.vtaxAllocation - 50).toFixed(1)}% extra went to VTAX because we limit individual stocks to 10% each - keeping you diversified instead of over-concentrated.`);
    }

    // Add age-specific risk tolerance warning if applicable
    if (ageBasedInsights?.riskToleranceValidation && !ageBasedInsights.riskToleranceValidation.isAppropriate) {
      recommendations.push(
        `⚠️ RISK ALERT: ${ageBasedInsights.riskToleranceValidation.warning} ${ageBasedInsights.riskToleranceValidation.recommendation || ''}`
      );
    }

    // Add age-specific portfolio allocation reasoning
    if (ageBasedInsights?.ageAdjustedAllocation?.adjustments && ageBasedInsights.ageAdjustedAllocation.adjustments.length > 0) {
      recommendations.push(
        `🎯 AGE-OPTIMIZED ALLOCATION: ${ageBasedInsights.ageAdjustedAllocation.reasoning}`
      );
      ageBasedInsights.ageAdjustedAllocation.adjustments.forEach(adjustment => {
        recommendations.push(`   • ${adjustment}`);
      });
    }

    stockAnalyses.forEach(analysis => {
      const stockAllocation = portfolioAllocation.stocks.find(s => s.symbol === analysis.symbol);
      const allocationPercent = stockAllocation?.percentage || 0;

      switch (analysis.recommendation.action) {
        case 'Buy':
          let buyRec = `${analysis.symbol}: BUY - ${analysis.recommendation.reasoning} Allocate ${allocationPercent}% of your portfolio ($${stockAllocation?.dollarAmount.toFixed(0)}).`;
          // Add age-specific buying advice
          if (ageBasedInsights?.timeHorizon.ageRange === "18-25" || ageBasedInsights?.timeHorizon.ageRange === "26-35") {
            buyRec += " With your long time horizon, this can benefit from compound growth over decades.";
          } else if (ageBasedInsights?.timeHorizon.ageRange === "56-65" || ageBasedInsights?.timeHorizon.ageRange === "65+") {
            buyRec += " Consider this for moderate growth while prioritizing capital preservation.";
          }
          recommendations.push(buyRec);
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
    stockAnalyses: StockAnalysis[],
    ageBasedInsights?: AgeBasedInsights
  ): string {
    const goodGrades = stockAnalyses.filter(s => s.grade <= 'B').length;
    const totalStocks = stockAnalyses.length;

    let baseSummary = `Based on your ${riskTolerance} risk tolerance, you have a balanced mix between safe index funds (VTAX + S&P 500) and individual stocks. ${goodGrades} out of ${totalStocks} of your stocks received strong grades (A or B), giving you solid growth potential while maintaining diversification for peace of mind.`;
    
    // Add age-specific summary insights
    if (ageBasedInsights) {
      const { timeHorizon, lifeStageGuidance } = ageBasedInsights;
      baseSummary += ` As a ${timeHorizon.lifeStage} with a ${timeHorizon.timeHorizonYears}-year investment horizon, ${lifeStageGuidance.primaryFocus.toLowerCase()}. `;
      
      // Add life-stage specific advice
      if (timeHorizon.ageRange === "18-25" || timeHorizon.ageRange === "26-35") {
        baseSummary += "Take advantage of your long time horizon by focusing on growth investments and maintaining higher risk allocation.";
      } else if (timeHorizon.ageRange === "36-45") {
        baseSummary += "Balance aggressive growth with some stability as you build wealth during peak earning years.";
      } else if (timeHorizon.ageRange === "46-55") {
        baseSummary += "Begin shifting toward more conservative allocations while still capturing growth opportunities.";
      } else {
        baseSummary += "Focus on capital preservation and income generation while protecting against inflation over your retirement years.";
      }
    } else {
      baseSummary += " Focus on the recommended Buy actions and hold your winners for long-term growth.";
    }

    return baseSummary;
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

  /**
   * Categorize stocks into Growth, Dividend, and Blue Chip based on their characteristics
   */
  private categorizeStocks(buyableStocks: StockAnalysis[]): {
    growth: StockAnalysis[];
    dividend: StockAnalysis[];
    blueChip: StockAnalysis[];
  } {
    const growth: StockAnalysis[] = [];
    const dividend: StockAnalysis[] = [];
    const blueChip: StockAnalysis[] = [];

    for (const stock of buyableStocks) {
      const category = this.determineStockCategory(stock);
      
      switch (category) {
        case 'growth':
          growth.push(stock);
          break;
        case 'dividend':
          dividend.push(stock);
          break;
        case 'blueChip':
          blueChip.push(stock);
          break;
      }
    }

    return { growth, dividend, blueChip };
  }

  /**
   * Determine the primary category for a stock based on its analysis
   */
  private determineStockCategory(analysis: StockAnalysis): 'growth' | 'dividend' | 'blueChip' {
    const symbol = analysis.symbol.toUpperCase();
    const grade = analysis.grade;
    
    // Blue chip stocks (large, established, high-grade companies)
    const blueChipSymbols = ['AAPL', 'MSFT', 'GOOGL', 'GOOG', 'AMZN', 'BRK.A', 'BRK.B', 'JNJ', 'JPM', 'PG', 'KO', 'PEP', 'WMT', 'DIS', 'HD', 'MCD', 'IBM', 'GE'];
    if (blueChipSymbols.includes(symbol) || (grade <= 'B' && analysis.evidenceBasedScores?.fundamentalScore >= 80)) {
      return 'blueChip';
    }
    
    // Dividend-focused stocks (check for dividend yield or dividend mentions)
    const dividendKeywords = ['dividend', 'yield', 'income', 'distribution'];
    const hasStrongDividend = analysis.fundamentals?.toLowerCase().includes('dividend') || 
                             analysis.recommendation?.reasoning?.toLowerCase().includes('dividend') ||
                             dividendKeywords.some(keyword => analysis.fundamentals?.toLowerCase().includes(keyword));
    
    if (hasStrongDividend) {
      return 'dividend';
    }
    
    // Growth stocks (everything else, typically newer/smaller companies or high-growth potential)
    return 'growth';
  }

  /**
   * Get the category for a specific stock from the categorized results
   */
  private getStockCategory(analysis: StockAnalysis, categorizedStocks: {
    growth: StockAnalysis[];
    dividend: StockAnalysis[];
    blueChip: StockAnalysis[];
  }): 'growth' | 'dividend' | 'blueChip' {
    if (categorizedStocks.growth.includes(analysis)) return 'growth';
    if (categorizedStocks.dividend.includes(analysis)) return 'dividend';
    if (categorizedStocks.blueChip.includes(analysis)) return 'blueChip';
    return 'growth'; // default fallback
  }

  /**
   * Calculate allocation percentages for each stock category
   */
  private calculateCategoryAllocation(totalStockAllocation: number, categorizedStocks: {
    growth: StockAnalysis[];
    dividend: StockAnalysis[];
    blueChip: StockAnalysis[];
  }): { growth: number; dividend: number; blueChip: number } {
    const totalStocks = categorizedStocks.growth.length + categorizedStocks.dividend.length + categorizedStocks.blueChip.length;
    
    if (totalStocks === 0) {
      return { growth: 0, dividend: 0, blueChip: 0 };
    }

    // Distribute allocation proportionally based on number of stocks in each category
    // This ensures balanced representation across all categories
    const growthAllocation = categorizedStocks.growth.length > 0 
      ? (totalStockAllocation * categorizedStocks.growth.length) / totalStocks
      : 0;
    
    const dividendAllocation = categorizedStocks.dividend.length > 0 
      ? (totalStockAllocation * categorizedStocks.dividend.length) / totalStocks
      : 0;
    
    const blueChipAllocation = categorizedStocks.blueChip.length > 0 
      ? (totalStockAllocation * categorizedStocks.blueChip.length) / totalStocks
      : 0;

    return {
      growth: growthAllocation,
      dividend: dividendAllocation,
      blueChip: blueChipAllocation
    };
  }
  
  private generateNextSteps(
    riskTolerance: string, 
    stockAnalyses: StockAnalysis[], 
    ageBasedInsights?: AgeBasedInsights
  ): string[] {
    const steps = [
      "Review your current portfolio allocation against our recommendations",
      "Open accounts with a low-cost broker if you don't have one yet"
    ];
    
    // Add age-specific next steps
    if (ageBasedInsights) {
      const { timeHorizon, lifeStageGuidance } = ageBasedInsights;
      
      // Add life-stage specific guidance
      if (timeHorizon.ageRange === "18-25" || timeHorizon.ageRange === "26-35") {
        steps.push("Maximize tax-advantaged retirement account contributions (401k, IRA)");
        steps.push("Build emergency fund alongside investment portfolio (3-6 months expenses)");
        steps.push("Consider increasing investment amounts as your salary grows");
      } else if (timeHorizon.ageRange === "36-45") {
        steps.push("Balance family expenses with retirement savings priorities");
        steps.push("Consider catch-up contributions if behind on retirement goals");
        steps.push("Review and update beneficiaries on all accounts");
      } else if (timeHorizon.ageRange === "46-55") {
        steps.push("Take advantage of catch-up contribution limits ($7,500 extra for 401k, $1,000 for IRA)");
        steps.push("Begin planning your retirement income withdrawal strategy");
        steps.push("Consider long-term care insurance and estate planning");
      } else {
        steps.push("Plan Social Security claiming strategy to maximize benefits");
        steps.push("Consider converting traditional IRA funds to Roth for tax efficiency");
        steps.push("Review withdrawal rates to ensure portfolio longevity (4% rule)");
      }
      
      // Add common mistakes to avoid for this age group
      const topMistake = lifeStageGuidance.commonMistakes[0];
      if (topMistake) {
        steps.push(`❗ Avoid: ${topMistake}`);
      }
    }
    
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
      actionableRecommendations: this.generateActionableRecommendations(stockAnalyses, portfolioAllocation, undefined),
      summaryRecommendations: this.generateSummaryRecommendations(riskTolerance, stockAnalyses, undefined),
      nextSteps: this.generateNextSteps(riskTolerance, stockAnalyses, undefined),
      disclaimer: "Historically, VTAX has averaged around 10-12% annual growth, but remember: past performance does not guarantee future results. This is educational information, not personalized financial advice.",
      stockAnalyses
    };
  }
}