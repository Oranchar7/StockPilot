import sgMail from '@sendgrid/mail';
import type { PersonalizedReport } from './reportGenerator';

if (!process.env.SENDGRID_API_KEY) {
  console.warn("SENDGRID_API_KEY environment variable not set - email functionality will be disabled");
}

sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

export class EmailService {
  async sendReport(report: PersonalizedReport): Promise<boolean> {
    try {
      if (!process.env.SENDGRID_API_KEY) {
        console.log('Email would be sent to:', report.prospect.email);
        return true; // Simulate success when no API key
      }

      const emailHtml = this.generateEmailHtml(report);

      const msg = {
        to: report.prospect.email,
        from: process.env.FROM_EMAIL || 'reports@smartportfolio.com',
        subject: `Your Personalized Stock Report for ${report.stockAnalysis.symbol}`,
        html: emailHtml,
        text: this.generateEmailText(report)
      };

      await sgMail.send(msg);
      return true;
    } catch (error) {
      console.error('Email sending error:', error);
      return false;
    }
  }

  private generateEmailHtml(report: PersonalizedReport): string {
    const gradeColors: Record<string, string> = {
      'A': '#059669',
      'B': '#0891b2', 
      'C': '#f59e0b',
      'D': '#f97316',
      'F': '#dc2626'
    };

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your Personalized Stock Report</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 30px 20px; text-align: center; border-radius: 8px; margin-bottom: 30px; }
            .grade-badge { display: inline-block; background: ${gradeColors[report.stockAnalysis.grade.grade]}; color: white; padding: 8px 16px; border-radius: 20px; font-weight: bold; margin: 10px 0; }
            .section { margin-bottom: 30px; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; }
            .section h3 { color: #1f2937; margin-top: 0; border-bottom: 2px solid #3b82f6; padding-bottom: 10px; }
            .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 15px; margin: 20px 0; }
            .metric { text-align: center; padding: 15px; background: #f9fafb; border-radius: 6px; }
            .metric-value { font-size: 18px; font-weight: bold; color: #1f2937; }
            .metric-label { font-size: 12px; color: #6b7280; margin-top: 5px; }
            .allocation-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .allocation-table th, .allocation-table td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
            .allocation-table th { background: #f3f4f6; font-weight: 600; }
            .recommendation { background: #ecfdf5; border: 1px solid #bbf7d0; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .recommendation-action { color: #059669; font-weight: bold; font-size: 18px; margin-bottom: 10px; }
            .links { margin: 20px 0; }
            .links a { color: #3b82f6; text-decoration: none; margin-right: 15px; }
            .disclaimer { background: #fef3c7; border: 1px solid #fbbf24; padding: 15px; border-radius: 6px; font-size: 12px; margin-top: 30px; }
            .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Your Personalized Stock Report</h1>
            <p>Main Focus: <strong>${report.stockAnalysis.symbol}</strong></p>
            <div class="grade-badge">Grade: ${report.stockAnalysis.grade.grade}</div>
        </div>

        <div class="section">
            <h3>🔍 Technical Analysis</h3>
            <p>${report.stockAnalysis.technicalAnalysis.momentum}</p>
            <div class="metrics">
                <div class="metric">
                    <div class="metric-value">$${report.stockAnalysis.technicalAnalysis.supportLevel}</div>
                    <div class="metric-label">Support Level</div>
                </div>
                <div class="metric">
                    <div class="metric-value">$${report.stockAnalysis.technicalAnalysis.resistanceLevel}</div>
                    <div class="metric-label">Resistance Level</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${report.stockAnalysis.technicalAnalysis.trend}</div>
                    <div class="metric-label">Trend</div>
                </div>
            </div>
        </div>

        <div class="section">
            <h3>📊 Financial Fundamentals</h3>
            <div class="metrics">
                <div class="metric">
                    <div class="metric-value">${report.stockAnalysis.fundamentals.revenueGrowth}%</div>
                    <div class="metric-label">Revenue Growth</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${report.stockAnalysis.fundamentals.profitMargin}%</div>
                    <div class="metric-label">Profit Margin</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${report.stockAnalysis.fundamentals.freeCashFlow}</div>
                    <div class="metric-label">Free Cash Flow</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${report.stockAnalysis.fundamentals.peRatio}</div>
                    <div class="metric-label">P/E Ratio</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${report.stockAnalysis.fundamentals.debtRatio}</div>
                    <div class="metric-label">Debt Ratio</div>
                </div>
            </div>
        </div>

        <div class="section">
            <h3>🏆 Recommended Portfolio Allocation</h3>
            <p><strong>Total Investment Capital: $${report.portfolioAllocation.totalCapital.toLocaleString()}</strong></p>
            <table class="allocation-table">
                <thead>
                    <tr>
                        <th>Asset Type</th>
                        <th>Allocation (% / $)</th>
                        <th>Notes</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>VTIAX</strong></td>
                        <td>${report.portfolioAllocation.vtax}% ($${report.portfolioAllocation.vtaxDollars.toLocaleString()})</td>
                        <td>Safe, diversified foundation</td>
                    </tr>
                    <tr>
                        <td><strong>S&P 500</strong></td>
                        <td>${report.portfolioAllocation.sp500}% ($${report.portfolioAllocation.sp500Dollars.toLocaleString()})</td>
                        <td>Large-cap exposure</td>
                    </tr>
                    <tr>
                        <td><strong>Blue Chip</strong></td>
                        <td>${report.portfolioAllocation.blueChip}% ($${report.portfolioAllocation.blueChipDollars.toLocaleString()})</td>
                        <td>Quality established companies</td>
                    </tr>
                    <tr>
                        <td><strong>Growth Stocks</strong></td>
                        <td>${report.portfolioAllocation.growth}% ($${report.portfolioAllocation.growthDollars.toLocaleString()})</td>
                        <td>Higher growth potential</td>
                    </tr>
                    <tr>
                        <td><strong>Dividend Stocks</strong></td>
                        <td>${report.portfolioAllocation.dividend}% ($${report.portfolioAllocation.dividendDollars.toLocaleString()})</td>
                        <td>Income generation</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="recommendation">
            <div class="recommendation-action">${report.stockAnalysis.recommendation.action}: ${report.stockAnalysis.symbol}</div>
            <p>${report.stockAnalysis.recommendation.reasoning}</p>
        </div>

        <div class="section">
            <h3>💡 VTAX & S&P 500 Benefits</h3>
            <p><strong>VTIAX:</strong> ${report.vtaxBenefits}</p>
            <p><strong>S&P 500:</strong> ${report.sp500Benefits}</p>
        </div>

        <div class="section">
            <h3>📋 Summary & Next Steps</h3>
            <p>${report.summary}</p>
            <ul>
                ${report.nextSteps.map(step => `<li>${step}</li>`).join('')}
            </ul>
        </div>

        <div class="section">
            <h3>🔗 Verify Our Analysis</h3>
            <div class="links">
                <a href="${report.stockAnalysis.verificationLinks.tradingView}" target="_blank">📈 TradingView Chart</a>
                <a href="${report.stockAnalysis.verificationLinks.morningstar}" target="_blank">⭐ Morningstar Data</a>
                <a href="${report.stockAnalysis.verificationLinks.yahooFinance}" target="_blank">💰 Yahoo Finance</a>
            </div>
        </div>

        <div class="disclaimer">
            <strong>Important Disclaimer:</strong> ${report.disclaimer}
        </div>

        <div class="footer">
            <p><strong>Smart Portfolio</strong> - Professional Stock Analysis Made Simple</p>
            <p>This report was generated automatically based on your portfolio inputs and current market data.</p>
        </div>
    </body>
    </html>
    `;
  }

  private generateEmailText(report: PersonalizedReport): string {
    return `
Your Personalized Stock Report for ${report.stockAnalysis.symbol}

GRADE: ${report.stockAnalysis.grade.grade}

TECHNICAL ANALYSIS:
- Support Level: $${report.stockAnalysis.technicalAnalysis.supportLevel}
- Resistance Level: $${report.stockAnalysis.technicalAnalysis.resistanceLevel}
- Trend: ${report.stockAnalysis.technicalAnalysis.trend}
- ${report.stockAnalysis.technicalAnalysis.momentum}

FINANCIAL FUNDAMENTALS:
- Revenue Growth: ${report.stockAnalysis.fundamentals.revenueGrowth}%
- Profit Margin: ${report.stockAnalysis.fundamentals.profitMargin}%
- Free Cash Flow: ${report.stockAnalysis.fundamentals.freeCashFlow}
- P/E Ratio: ${report.stockAnalysis.fundamentals.peRatio}
- Debt Ratio: ${report.stockAnalysis.fundamentals.debtRatio}

PORTFOLIO ALLOCATION (Total Capital: $${report.portfolioAllocation.totalCapital.toLocaleString()}):
- VTIAX: ${report.portfolioAllocation.vtax}% ($${report.portfolioAllocation.vtaxDollars.toLocaleString()})
- S&P 500: ${report.portfolioAllocation.sp500}% ($${report.portfolioAllocation.sp500Dollars.toLocaleString()})
- Blue Chip: ${report.portfolioAllocation.blueChip}% ($${report.portfolioAllocation.blueChipDollars.toLocaleString()})
- Growth: ${report.portfolioAllocation.growth}% ($${report.portfolioAllocation.growthDollars.toLocaleString()})
- Dividend: ${report.portfolioAllocation.dividend}% ($${report.portfolioAllocation.dividendDollars.toLocaleString()})

RECOMMENDATION: ${report.stockAnalysis.recommendation.action}
${report.stockAnalysis.recommendation.reasoning}

VTAX BENEFITS: ${report.vtaxBenefits}
S&P 500 BENEFITS: ${report.sp500Benefits}

SUMMARY: ${report.summary}

NEXT STEPS:
${report.nextSteps.map((step, i) => `${i + 1}. ${step}`).join('\n')}

VERIFICATION LINKS:
- TradingView: ${report.stockAnalysis.verificationLinks.tradingView}
- Morningstar: ${report.stockAnalysis.verificationLinks.morningstar}
- Yahoo Finance: ${report.stockAnalysis.verificationLinks.yahooFinance}

DISCLAIMER: ${report.disclaimer}

---
Smart Portfolio - Professional Stock Analysis Made Simple
    `.trim();
  }
}
