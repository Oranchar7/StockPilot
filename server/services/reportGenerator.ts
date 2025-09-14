import type { Submission } from "@shared/schema";
import { StockAnalysisService, type PersonalizedReport, type AgeRange } from "./stockAnalysis";

export class ReportGeneratorService {
  private stockAnalysisService = new StockAnalysisService();

  async generatePersonalizedReport(
    submission: Submission
  ): Promise<PersonalizedReport> {
    // Extract stocks from submission
    const stocks: string[] = [];
    if (submission.stock1) stocks.push(submission.stock1.toUpperCase());
    if (submission.stock2) stocks.push(submission.stock2.toUpperCase());
    if (submission.stock3) stocks.push(submission.stock3.toUpperCase());
    if (submission.interestedStock && !submission.ownsStocks) {
      stocks.push(submission.interestedStock.toUpperCase());
    }

    // Determine main stock for detailed analysis
    const mainStock = submission.mainStock || stocks[0];

    // Generate the complete personalized report using the master prompt structure
    return await this.stockAnalysisService.generatePersonalizedReport(
      submission.email,
      parseFloat(submission.capitalAmount),
      submission.riskTolerance as 'conservative' | 'moderate' | 'aggressive',
      stocks,
      mainStock,
      submission.ageRange as AgeRange | undefined,
      submission.ownsStocks
    );
  }
}