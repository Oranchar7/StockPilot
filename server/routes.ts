import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSubmissionSchema } from "@shared/schema";
import { StockAnalysisService } from "./services/stockAnalysis";
import { ReportGeneratorService, PersonalizedReport } from "./services/reportGenerator";
import { EmailService, testGmailSending } from "./services/emailService";

export async function registerRoutes(app: Express): Promise<Server> {
  const stockAnalysisService = new StockAnalysisService();
  const reportGeneratorService = new ReportGeneratorService();
  const emailService = new EmailService();

  // Submit portfolio form and generate report
  app.post("/api/submit-portfolio", async (req, res) => {
    try {
      // Validate request body
      const validatedData = insertSubmissionSchema.parse(req.body);
      
      // Create submission record
      const submission = await storage.createSubmission(validatedData);
      
      // Collect all stocks for analysis
      const stocks: string[] = [];
      if (validatedData.ownsStocks) {
        // User owns stocks - analyze their holdings
        if (validatedData.stock1) stocks.push(validatedData.stock1);
        if (validatedData.stock2) stocks.push(validatedData.stock2);
        if (validatedData.stock3) stocks.push(validatedData.stock3);
      } else {
        // User doesn't own stocks but is interested in one
        if (validatedData.interestedStock) {
          stocks.push(validatedData.interestedStock);
        }
      }
      
      // Fallback if no stocks specified
      if (stocks.length === 0) {
        stocks.push('AAPL'); // Default analysis
      }
      
      // Analyze all stocks
      const stockAnalyses = await Promise.all(
        stocks.map(symbol => stockAnalysisService.analyzeStock(symbol.toUpperCase()))
      );
      
      // Store stock analyses
      await Promise.all(
        stockAnalyses.map(analysis => 
          storage.createStockAnalysis({
            symbol: analysis.symbol,
            grade: analysis.grade.grade,
            technicalAnalysis: analysis.technicalAnalysis,
            fundamentals: analysis.fundamentals,
            recommendation: analysis.recommendation.action,
            reasoning: analysis.recommendation.reasoning
          })
        )
      );
      
      // Generate personalized report
      const personalizedReport = await reportGeneratorService.generatePersonalizedReport(
        submission,
        stockAnalyses
      );
      
      // Create report record
      const report = await storage.createReport({
        submissionId: submission.id,
        reportContent: personalizedReport,
        emailSent: false
      });
      
      // Send email
      const emailSent = await emailService.sendReport(personalizedReport);
      
      // Update email status
      await storage.updateReportEmailStatus(report.id, emailSent);
      
      res.json({
        success: true,
        submissionId: submission.id,
        reportId: report.id,
        emailSent,
        reportData: personalizedReport,
        message: emailSent 
          ? "Your personalized report has been emailed to you!" 
          : "Report generated successfully, but email delivery failed. Please contact support."
      });
      
    } catch (error) {
      console.error('Portfolio submission error:', error);
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to process portfolio submission"
      });
    }
  });

  // Get report by ID (for debugging/admin)
  app.get("/api/reports/:id", async (req, res) => {
    try {
      const report = await storage.getReport(req.params.id);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      console.error('Get report error:', error);
      res.status(500).json({ error: "Failed to fetch report" });
    }
  });

  // Get submission by ID (for debugging/admin)
  app.get("/api/submissions/:id", async (req, res) => {
    try {
      const submission = await storage.getSubmission(req.params.id);
      if (!submission) {
        return res.status(404).json({ error: "Submission not found" });
      }
      res.json(submission);
    } catch (error) {
      console.error('Get submission error:', error);
      res.status(500).json({ error: "Failed to fetch submission" });
    }
  });

  // Send report email from results screen
  app.post("/api/send-report-email", async (req, res) => {
    try {
      const { reportId } = req.body;
      if (!reportId) {
        return res.status(400).json({ error: "Report ID is required" });
      }

      const report = await storage.getReport(reportId);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }

      if (report.emailSent) {
        return res.json({ success: true, message: "Email already sent" });
      }

      const emailSent = await emailService.sendReport(report.reportContent as PersonalizedReport);
      await storage.updateReportEmailStatus(reportId, emailSent);
      
      res.json({
        success: emailSent,
        message: emailSent 
          ? "Report sent to your email successfully!" 
          : "Failed to send email. Please try again later."
      });
    } catch (error) {
      console.error('Send report email error:', error);
      res.status(500).json({
        success: false,
        error: "Failed to send email"
      });
    }
  });

  // Test Gmail sending
  app.post("/api/test-gmail", async (req, res) => {
    try {
      console.log('Gmail test endpoint called');
      await testGmailSending();
      res.json({
        success: true,
        message: "Test email sent! Check your Gmail inbox."
      });
    } catch (error) {
      console.error('Gmail test failed:', error);
      res.status(500).json({
        success: false,
        error: "Gmail test failed. Check your credentials and app password."
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "healthy",
      timestamp: new Date().toISOString(),
      services: {
        database: !!process.env.DATABASE_URL,
        openai: !!process.env.OPENAI_API_KEY,
        email: !!(
          process.env.SENDGRID_API_KEY || 
          (process.env.GMAIL_CLIENT_ID && 
           process.env.GMAIL_CLIENT_SECRET && 
           process.env.GMAIL_REFRESH_TOKEN && 
           process.env.GMAIL_USER)
        )
      }
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
