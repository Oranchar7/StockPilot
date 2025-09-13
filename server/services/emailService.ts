import nodemailer from 'nodemailer';
import { google } from 'googleapis';
import sgMail from '@sendgrid/mail';
import type { PersonalizedReport } from './stockAnalysis';

// Email configuration check
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  console.log('SendGrid configured for email sending');
} else if (!process.env.GMAIL_CLIENT_ID || !process.env.GMAIL_CLIENT_SECRET || !process.env.GMAIL_REFRESH_TOKEN || !process.env.GMAIL_USER) {
  console.warn("Email configuration missing - email functionality will be disabled");
  console.warn("Options: Add SENDGRID_API_KEY OR OAuth2 credentials (GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, GMAIL_USER)");
}

// Create OAuth2 client
const OAuth2 = google.auth.OAuth2;
const oauth2Client = new OAuth2(
  process.env.GMAIL_CLIENT_ID,
  process.env.GMAIL_CLIENT_SECRET,
  'https://developers.google.com/oauthplayground'
);

// Set refresh token
oauth2Client.setCredentials({
  refresh_token: process.env.GMAIL_REFRESH_TOKEN
});

// Function to create transporter with fresh access token
const createTransporter = async () => {
  try {
    // Get access token
    const accessToken = await new Promise<string>((resolve, reject) => {
      oauth2Client.getAccessToken((err, token) => {
        if (err) {
          console.error('Error getting access token:', err);
          reject(err);
        } else {
          resolve(token || '');
        }
      });
    });

    // Create transporter with OAuth2
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: process.env.GMAIL_USER,
        clientId: process.env.GMAIL_CLIENT_ID,
        clientSecret: process.env.GMAIL_CLIENT_SECRET,
        refreshToken: process.env.GMAIL_REFRESH_TOKEN,
        accessToken: accessToken,
      },
    });

    return transporter;
  } catch (error) {
    console.error('Error creating OAuth2 transporter:', error);
    throw error;
  }
};

// Reusable async function for sending emails (SendGrid + Gmail fallback)
export async function sendReportEmail(to: string, subject: string, body: string): Promise<boolean> {
  try {
    // Try SendGrid first (simpler and more reliable)
    if (process.env.SENDGRID_API_KEY) {
      const msg = {
        to: to,
        from: process.env.GMAIL_USER || 'noreply@smartportfolio.com', // Use GMAIL_USER as sender or default
        subject: subject,
        text: body
      };

      await sgMail.send(msg);
      console.log('Email sent successfully via SendGrid to:', to);
      return true;
    }

    // Fallback to Gmail OAuth2 if SendGrid not available
    if (process.env.GMAIL_CLIENT_ID && process.env.GMAIL_CLIENT_SECRET && process.env.GMAIL_REFRESH_TOKEN && process.env.GMAIL_USER) {
      const transporter = await createTransporter();
      
      const mailOptions = {
        from: process.env.GMAIL_USER,
        to: to,
        subject: subject,
        text: body
      };

      await transporter.sendMail(mailOptions);
      console.log('Email sent successfully via Gmail OAuth2 to:', to);
      return true;
    }

    // No email configuration available
    console.log('Email would be sent to:', to);
    console.log('Subject:', subject);
    console.log('Body preview:', body.substring(0, 100) + '...');
    console.log('No email service configured - add SENDGRID_API_KEY or Gmail OAuth2 credentials');
    return true; // Simulate success for development
  } catch (error) {
    console.error('Email sending error:', error);
    return false;
  }
}

// Test function to verify email sending works (SendGrid or Gmail)
export async function testGmailSending(): Promise<void> {
  const testEmail = process.env.GMAIL_USER || 'test@example.com';
  const emailService = process.env.SENDGRID_API_KEY ? 'SendGrid' : 
                      (process.env.GMAIL_CLIENT_ID && process.env.GMAIL_REFRESH_TOKEN) ? 'Gmail OAuth2' : 'None';

  if (emailService === 'None') {
    console.error('No email service configured - add SENDGRID_API_KEY or Gmail OAuth2 credentials');
    return;
  }

  const testMessage = `
Test Email from Smart Portfolio System

This is a test email to verify that email sending is working correctly.

Test Details:
- Email Service: ${emailService}
- Sent to: ${testEmail}
- Date: ${new Date().toISOString()}
- System: Smart Portfolio - Automated Stock Report System

If you receive this email, email integration is working properly!

Best regards,
Smart Portfolio Team
  `.trim();

  console.log(`Sending test email via ${emailService}...`);
  const success = await sendReportEmail(
    testEmail,
    `Test: ${emailService} Email Integration Working`,
    testMessage
  );

  if (success) {
    console.log(`✅ Test email sent successfully via ${emailService}! Check your inbox.`);
  } else {
    console.log(`❌ Test email failed via ${emailService}. Check your configuration.`);
  }
}

export class EmailService {
  async sendReport(report: PersonalizedReport): Promise<boolean> {
    try {
      const emailHtml = this.generateEmailHtml(report);
      const emailText = this.generateEmailText(report);
      const subject = `Your Personalized Stock Report for ${report.mainStockAnalysis.symbol}`;

      // Try SendGrid first
      if (process.env.SENDGRID_API_KEY) {
        const msg = {
          to: report.clientEmail,
          from: process.env.GMAIL_USER || 'noreply@smartportfolio.com',
          subject: subject,
          text: emailText,
          html: emailHtml
        };

        await sgMail.send(msg);
        console.log('Report email sent successfully via SendGrid to:', report.clientEmail);
        return true;
      }

      // Fallback to Gmail OAuth2
      if (process.env.GMAIL_CLIENT_ID && process.env.GMAIL_CLIENT_SECRET && process.env.GMAIL_REFRESH_TOKEN && process.env.GMAIL_USER) {
        const transporter = await createTransporter();
        const mailOptions = {
          from: process.env.GMAIL_USER,
          to: report.clientEmail,
          subject: subject,
          html: emailHtml,
          text: emailText
        };

        await transporter.sendMail(mailOptions);
        console.log('Report email sent successfully via Gmail OAuth2 to:', report.clientEmail);
        return true;
      }

      // No email service configured
      console.log('Email would be sent to:', report.clientEmail);
      console.log('Subject:', subject);
      console.log('No email service configured - add SENDGRID_API_KEY or Gmail OAuth2 credentials');
      return true; // Simulate success for development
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

    // Safety check for mainStockAnalysis
    if (!report.mainStockAnalysis) {
      console.error('Missing mainStockAnalysis in report data');
      throw new Error('Report data is incomplete - missing mainStockAnalysis');
    }

    const mainGrade = report.mainStockAnalysis.grade || 'C';
    const gradeColor = gradeColors[mainGrade] || gradeColors['C'];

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
            .grade-badge { display: inline-block; background: ${gradeColor}; color: white; padding: 8px 16px; border-radius: 20px; font-weight: bold; margin: 10px 0; }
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
            .secondary-stocks { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0; }
            .stock-card { padding: 15px; background: #f9fafb; border-radius: 8px; text-align: center; border: 2px solid #e5e7eb; }
            .stock-grade { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
            .links { margin: 20px 0; }
            .links a { color: #3b82f6; text-decoration: none; margin-right: 15px; }
            .disclaimer { background: #fef3c7; border: 1px solid #fbbf24; padding: 15px; border-radius: 6px; font-size: 12px; margin-top: 30px; }
            .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Your Personalized Stock Report</h1>
            <p>Main Focus: <strong>${report.mainStockAnalysis.symbol || 'Stock Analysis'}</strong> (${report.mainStockAnalysis.companyName || 'Investment Analysis'})</p>
            <div class="grade-badge">Grade: ${mainGrade}</div>
        </div>

        <div class="section">
            <h3>🔍 Technical Analysis - ${report.mainStockAnalysis.symbol || 'Stock'}</h3>
            <p>${report.mainStockAnalysis.technicalAnalysis || 'Technical analysis pending'}</p>
        </div>

        <div class="section">
            <h3>📊 Financial Fundamentals - ${report.mainStockAnalysis.symbol || 'Stock'}</h3>
            <p>${report.mainStockAnalysis.fundamentals || 'Fundamental analysis pending'}</p>
        </div>

        <div class="section">
            <h3>🌐 Market Trends</h3>
            <p>${report.mainStockAnalysis.marketTrends || 'Market trends analysis pending'}</p>
        </div>

        ${report.secondaryStocks && report.secondaryStocks.length > 0 ? `
        <div class="section">
            <h3>📈 Secondary Stock Analysis</h3>
            <div class="secondary-stocks">
                ${report.secondaryStocks.map(stock => `
                    <div class="stock-card">
                        <div class="stock-grade" style="color: ${gradeColors[stock.grade]}">${stock.grade}</div>
                        <strong>${stock.symbol}</strong>
                        <p style="font-size: 14px; margin-top: 10px;">${stock.tip}</p>
                    </div>
                `).join('')}
            </div>
        </div>
        ` : ''}

        <div class="section">
            <h3>🏆 Recommended Portfolio Allocation</h3>
            <p><strong>Total Investment Capital: $${report.capitalAmount.toLocaleString()}</strong></p>
            <table class="allocation-table">
                <thead>
                    <tr>
                        <th>Asset Type</th>
                        <th>Allocation (%)</th>
                        <th>Dollar Amount</th>
                        <th>Notes</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>VTAX (Total Market)</strong></td>
                        <td>${report.portfolioAllocation.vtaxAllocation}%</td>
                        <td>$${Math.round(report.capitalAmount * report.portfolioAllocation.vtaxAllocation / 100).toLocaleString()}</td>
                        <td>Safe, diversified foundation</td>
                    </tr>
                    ${report.portfolioAllocation.spAllocation > 0 ? `
                    <tr>
                        <td><strong>S&P 500</strong></td>
                        <td>${report.portfolioAllocation.spAllocation}%</td>
                        <td>$${Math.round(report.capitalAmount * report.portfolioAllocation.spAllocation / 100).toLocaleString()}</td>
                        <td>Large-cap exposure</td>
                    </tr>
                    ` : ''}
                    ${report.portfolioAllocation.stocks.map(stock => `
                    <tr>
                        <td><strong>${stock.symbol}</strong></td>
                        <td>${stock.percentage}%</td>
                        <td>$${stock.dollarAmount.toLocaleString()}</td>
                        <td>Individual stock pick</td>
                    </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>

        <div class="recommendation">
            <div class="recommendation-action">${report.mainStockAnalysis.recommendation.action}: ${report.mainStockAnalysis.symbol}</div>
            <p>${report.mainStockAnalysis.recommendation.reasoning}</p>
        </div>

        ${report.actionableRecommendations && report.actionableRecommendations.length > 0 ? `
        <div class="section">
            <h3>💡 Actionable Recommendations</h3>
            <ul>
                ${report.actionableRecommendations.map(rec => `<li>${rec}</li>`).join('')}
            </ul>
        </div>
        ` : ''}

        <div class="section">
            <h3>🔍 VTAX & S&P 500 Benefits</h3>
            <p><strong>VTAX:</strong> ${report.vtaxBenefits}</p>
            <p><strong>S&P 500:</strong> ${report.sp500Benefits}</p>
        </div>

        <div class="section">
            <h3>📋 Summary & Next Steps</h3>
            <p>${report.summaryRecommendations}</p>
            <ul>
                ${report.nextSteps.map((step: string) => `<li>${step}</li>`).join('')}
            </ul>
        </div>

        <div class="section">
            <h3>🔗 Verify Our Analysis</h3>
            <div class="links">
                <a href="${report.mainStockAnalysis.verificationLinks.technical}" target="_blank">📈 Technical Chart</a>
                <a href="${report.mainStockAnalysis.verificationLinks.fundamentals}" target="_blank">📊 Fundamentals Data</a>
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
Your Personalized Stock Report for ${report.mainStockAnalysis.symbol}

MAIN STOCK: ${report.mainStockAnalysis.symbol} (${report.mainStockAnalysis.companyName})
GRADE: ${report.mainStockAnalysis.grade}

TECHNICAL ANALYSIS:
${report.mainStockAnalysis.technicalAnalysis}

FINANCIAL FUNDAMENTALS:
${report.mainStockAnalysis.fundamentals}

MARKET TRENDS:
${report.mainStockAnalysis.marketTrends}

${report.secondaryStocks && report.secondaryStocks.length > 0 ? `SECONDARY STOCKS:
${report.secondaryStocks.map(stock => `- ${stock.symbol}: Grade ${stock.grade} - ${stock.tip}`).join('\n')}

` : ''}PORTFOLIO ALLOCATION (Total Capital: $${report.capitalAmount.toLocaleString()}):
- VTAX (Total Market): ${report.portfolioAllocation.vtaxAllocation}% ($${Math.round(report.capitalAmount * report.portfolioAllocation.vtaxAllocation / 100).toLocaleString()})
${report.portfolioAllocation.spAllocation > 0 ? `- S&P 500: ${report.portfolioAllocation.spAllocation}% ($${Math.round(report.capitalAmount * report.portfolioAllocation.spAllocation / 100).toLocaleString()})` : ''}
${report.portfolioAllocation.stocks.map(stock => `- ${stock.symbol}: ${stock.percentage}% ($${stock.dollarAmount.toLocaleString()})`).join('\n')}

RECOMMENDATION: ${report.mainStockAnalysis.recommendation.action}
${report.mainStockAnalysis.recommendation.reasoning}

${report.actionableRecommendations && report.actionableRecommendations.length > 0 ? `ACTIONABLE RECOMMENDATIONS:
${report.actionableRecommendations.map((rec, i) => `${i + 1}. ${rec}`).join('\n')}

` : ''}VTAX BENEFITS: ${report.vtaxBenefits}
S&P 500 BENEFITS: ${report.sp500Benefits}

SUMMARY & RECOMMENDATIONS: ${report.summaryRecommendations}

NEXT STEPS:
${report.nextSteps.map((step, i) => `${i + 1}. ${step}`).join('\n')}

VERIFICATION LINKS:
- Technical Chart: ${report.mainStockAnalysis.verificationLinks.technical}
- Fundamentals Data: ${report.mainStockAnalysis.verificationLinks.fundamentals}

DISCLAIMER: ${report.disclaimer}

---
Smart Portfolio - Professional Stock Analysis Made Simple
    `.trim();
  }
}
