import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const submissions = pgTable("submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull(),
  ownsStocks: boolean("owns_stocks").notNull(),
  stock1: text("stock1"),
  stock2: text("stock2"),
  stock3: text("stock3"),
  interestedStock: text("interested_stock"),
  mainStock: text("main_stock"),
  riskTolerance: text("risk_tolerance").notNull(),
  capitalAmount: decimal("capital_amount", { precision: 12, scale: 2 }).notNull(),
  ageRange: text("age_range"),
  submissionTimestamp: timestamp("submission_timestamp").defaultNow().notNull(),
});

export const stockAnalyses = pgTable("stock_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  symbol: text("symbol").notNull(),
  grade: text("grade").notNull(),
  technicalAnalysis: text("technical_analysis").notNull(),
  fundamentals: text("fundamentals").notNull(),
  marketTrends: text("market_trends"),
  economicOutlook: text("economic_outlook"),
  recommendation: text("recommendation").notNull(),
  reasoning: text("reasoning").notNull(),
  realMetrics: jsonb("real_metrics"),
  dataSources: jsonb("data_sources"),
  dataTimestamp: timestamp("data_timestamp"),
  verificationLinks: jsonb("verification_links"),
  evidenceBasedScores: jsonb("evidence_based_scores"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  submissionId: varchar("submission_id").references(() => submissions.id).notNull(),
  reportContent: jsonb("report_content").notNull(),
  emailSent: boolean("email_sent").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertSubmissionSchema = createInsertSchema(submissions).omit({
  id: true,
  submissionTimestamp: true,
}).extend({
  capitalAmount: z.coerce.number().min(100),
  ownsStocks: z.coerce.boolean(),
  riskTolerance: z.enum(["conservative", "moderate", "aggressive"]),
  ageRange: z.enum(["18-25", "26-35", "36-45", "46-55", "56-65", "65+"], {
    required_error: "Please select your age range"
  }),
});

export const insertStockAnalysisSchema = createInsertSchema(stockAnalyses).omit({
  id: true,
  createdAt: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;
export type Submission = typeof submissions.$inferSelect;
export type InsertStockAnalysis = z.infer<typeof insertStockAnalysisSchema>;
export type StockAnalysis = typeof stockAnalyses.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;
