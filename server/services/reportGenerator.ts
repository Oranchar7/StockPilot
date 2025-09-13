import OpenAI from "openai";
import type { Submission, StockAnalysis } from "@shared/schema";
import type { CompleteStockAnalysis } from "./stockAnalysis";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "default_key"
});

export interface PortfolioAllocation {
  vtax: number;
  sp500: number;
  blueChip: number;
  growth: number;
  dividend: number;
  // Dollar amounts
  vtaxDollars: number;
  sp500Dollars: number;
  blueChipDollars: number;
  growthDollars: number;
  dividendDollars: number;
  totalCapital: number;
}

export interface StockGradeCard {
  symbol: string;
  grade: string;
  tip: string;
}

export interface PersonalizedReport {
  prospect: {
    email: string;
    mainStock: string;
  };
  mainStockAnalysis: CompleteStockAnalysis;
  secondaryStocks: StockGradeCard[];
  portfolioAllocation: PortfolioAllocation;
  vtaxBenefits: string;
  sp500Benefits: string;
  summary: string;
  nextSteps: string[];
  disclaimer: string;
}

export class ReportGeneratorService {
  generatePortfolioAllocation(
    riskTolerance: string, 
    stockAnalyses: CompleteStockAnalysis[],
    capitalAmount: number
  ): PortfolioAllocation {
    // Base allocation (Conservative) - only percentages initially
    let allocation = {
      vtax: 50,
      sp500: 20,
      blueChip: 10,
      growth: 10,
      dividend: 10
    };

    // Apply risk tolerance adjustments
    switch (riskTolerance) {
      case 'moderate':
        // Dividend +10% (from S&P 500, reducing it by 10%)
        allocation.sp500 -= 10;
        allocation.dividend += 10;
        break;
      case 'aggressive':
        // Remove S&P 500 (0%), allocate +10% Growth +10% Dividend
        allocation.sp500 = 0;
        allocation.growth += 10;
        allocation.dividend += 10;
        break;
    }

    // Calculate desired stock allocation based on recommendations
    let desiredStockAllocation = 0;

    for (const analysis of stockAnalyses) {
      if (analysis.recommendation.action === 'Buy') {
        desiredStockAllocation += 10; // 10% per Buy stock
      } else if (analysis.recommendation.action === 'Hold') {
        desiredStockAllocation += 5; // 5% per Hold stock
      }
      // Avoid = 0% allocation
    }

    // Get available stock allocation buckets
    const maxStockAllocation = allocation.blueChip + allocation.growth + allocation.dividend;
    
    // Clamp desired allocation to available bucket space
    const actualStockAllocation = Math.min(desiredStockAllocation, maxStockAllocation);
    
    // Calculate scaling factor if we need to reduce stock buckets proportionally
    if (actualStockAllocation < maxStockAllocation) {
      const scaleFactor = actualStockAllocation / maxStockAllocation;
      
      // Scale down the stock allocations proportionally
      const scaledBlueChip = Math.floor(allocation.blueChip * scaleFactor);
      const scaledGrowth = Math.floor(allocation.growth * scaleFactor);
      const scaledDividend = Math.floor(allocation.dividend * scaleFactor);
      
      // Calculate the exact unused allocation including rounding
      const totalScaledStock = scaledBlueChip + scaledGrowth + scaledDividend;
      const unusedStockAllocation = maxStockAllocation - totalScaledStock;
      
      // Apply the scaled values
      allocation.blueChip = scaledBlueChip;
      allocation.growth = scaledGrowth;
      allocation.dividend = scaledDividend;
      allocation.vtax += unusedStockAllocation;
    }

    // Calculate dollar amounts
    const vtaxDollars = Math.round((allocation.vtax / 100) * capitalAmount);
    const sp500Dollars = Math.round((allocation.sp500 / 100) * capitalAmount);
    const blueChipDollars = Math.round((allocation.blueChip / 100) * capitalAmount);
    const growthDollars = Math.round((allocation.growth / 100) * capitalAmount);
    const dividendDollars = Math.round((allocation.dividend / 100) * capitalAmount);
    
    // Calculate total allocated
    const totalAllocated = vtaxDollars + sp500Dollars + blueChipDollars + growthDollars + dividendDollars;
    
    // Any unallocated remainder goes to VTIAX (which is tracked as vtax)
    const remainder = capitalAmount - totalAllocated;
    const finalVtaxDollars = vtaxDollars + remainder;
    
    // Recalculate VTAX percentage to reflect the remainder
    const finalVtaxPercentage = Math.round((finalVtaxDollars / capitalAmount) * 100);

    return {
      vtax: finalVtaxPercentage,
      sp500: allocation.sp500,
      blueChip: allocation.blueChip,
      growth: allocation.growth,
      dividend: allocation.dividend,
      vtaxDollars: finalVtaxDollars,
      sp500Dollars,
      blueChipDollars,
      growthDollars,
      dividendDollars,
      totalCapital: capitalAmount
    };
  }

  generateStockTip(analysis: CompleteStockAnalysis): string {
    const { grade, recommendation } = analysis;
    
    if (recommendation.action === 'Buy' && ['A', 'A+', 'B+'].includes(grade.grade)) {
      return `Strong ${grade.grade} grade stock - Consider increasing your position when market conditions are favorable.`;
    } else if (recommendation.action === 'Buy') {
      return `${grade.grade} grade with buy signal - Good for diversification but watch for entry points.`;
    } else if (recommendation.action === 'Hold') {
      return `${grade.grade} grade - Hold your current position and monitor quarterly earnings.`;
    } else {
      return `${grade.grade} grade - Consider reducing position size or exploring alternatives.`;
    }
  }

  async generatePersonalizedReport(
    submission: Submission, 
    stockAnalyses: CompleteStockAnalysis[]
  ): Promise<PersonalizedReport> {
    const mainStock = submission.mainStock || submission.stock1 || '';
    const mainAnalysis = stockAnalyses.find(a => a.symbol === mainStock) || stockAnalyses[0];
    
    if (!mainAnalysis) {
      throw new Error('No stock analysis available');
    }

    // Get secondary stocks (all except main stock)
    const secondaryAnalyses = stockAnalyses.filter(a => a.symbol !== mainAnalysis.symbol);
    
    // Generate tips for secondary stocks
    const secondaryStocks: StockGradeCard[] = secondaryAnalyses.map(analysis => ({
      symbol: analysis.symbol,
      grade: analysis.grade.grade,
      tip: this.generateStockTip(analysis)
    }));

    const portfolioAllocation = this.generatePortfolioAllocation(
      submission.riskTolerance, 
      stockAnalyses,
      parseFloat(submission.capitalAmount)
    );

    try {

      const prompt = `
        Generate a personalized investment report for a ${submission.riskTolerance} risk tolerance investor. 
        Main stock focus: ${mainStock}
        
        Stock analysis summary:
        - Grade: ${mainAnalysis.grade.grade}
        - Recommendation: ${mainAnalysis.recommendation.action}
        - Technical trend: ${mainAnalysis.technicalAnalysis.trend}
        
        Portfolio allocation (Total Capital: $${portfolioAllocation.totalCapital.toLocaleString()}):
        - VTIAX: ${portfolioAllocation.vtax}% ($${portfolioAllocation.vtaxDollars.toLocaleString()})
        - S&P 500: ${portfolioAllocation.sp500}% ($${portfolioAllocation.sp500Dollars.toLocaleString()})
        - Blue Chip: ${portfolioAllocation.blueChip}% ($${portfolioAllocation.blueChipDollars.toLocaleString()})
        - Growth: ${portfolioAllocation.growth}% ($${portfolioAllocation.growthDollars.toLocaleString()})
        - Dividend: ${portfolioAllocation.dividend}% ($${portfolioAllocation.dividendDollars.toLocaleString()})
        
        Generate content for:
        1. VTAX benefits (one sentence)
        2. S&P 500 benefits (one sentence)
        3. Summary paragraph for beginners
        4. Next steps (3-4 actionable items)
        
        Respond in JSON format:
        {
          "vtaxBenefits": "one sentence about VTAX benefits",
          "sp500Benefits": "one sentence about S&P 500 benefits", 
          "summary": "beginner-friendly summary paragraph",
          "nextSteps": ["actionable step 1", "actionable step 2", "actionable step 3"]
        }
        
        Use encouraging, clear language suitable for beginners. Be specific and actionable.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a friendly financial advisor writing for beginners. Use clear, encouraging language and provide specific, actionable advice."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" }
      });

      const generatedContent = JSON.parse(response.choices[0].message.content || '{}');

      return {
        prospect: {
          email: submission.email,
          mainStock: mainStock
        },
        mainStockAnalysis: mainAnalysis,
        secondaryStocks,
        portfolioAllocation,
        vtaxBenefits: generatedContent.vtaxBenefits || "VTAX provides broad market diversification with low fees, reducing risk while maintaining growth potential.",
        sp500Benefits: generatedContent.sp500Benefits || "S&P 500 offers exposure to America's largest companies with a proven long-term track record.",
        summary: generatedContent.summary || "Based on your portfolio and risk tolerance, we recommend a balanced approach combining safe diversified funds with targeted stock investments.",
        nextSteps: generatedContent.nextSteps || [
          "Review your current portfolio allocation",
          "Consider rebalancing based on recommendations",
          "Set up regular investment schedule",
          "Monitor performance quarterly"
        ],
        disclaimer: "Past performance is not a guarantee of future results. This analysis is for educational purposes only and should not be considered as financial advice. Please consult with a licensed financial advisor before making investment decisions."
      };
    } catch (error) {
      console.error('Report generation error:', error);
      // Return fallback report content when OpenAI fails
      return {
        prospect: {
          email: submission.email,
          mainStock: mainStock
        },
        mainStockAnalysis: mainAnalysis,
        secondaryStocks,
        portfolioAllocation,
        vtaxBenefits: "VTAX provides broad market diversification with low fees, reducing risk while maintaining growth potential.",
        sp500Benefits: "S&P 500 offers exposure to America's largest companies with a proven long-term track record.",
        summary: `Based on your ${submission.riskTolerance} risk tolerance and holdings like ${mainStock}, we recommend a balanced approach combining safe diversified funds with targeted stock investments.`,
        nextSteps: [
          "Review your current portfolio allocation",
          "Consider rebalancing based on recommendations", 
          "Set up regular investment schedule",
          "Monitor performance quarterly"
        ],
        disclaimer: "Past performance is not a guarantee of future results. This analysis is for educational purposes only and should not be considered as financial advice. Please consult with a licensed financial advisor before making investment decisions."
      };
    }
  }
}
