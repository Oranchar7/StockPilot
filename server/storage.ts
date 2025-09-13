import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { 
  type User, 
  type InsertUser,
  type Submission,
  type InsertSubmission,
  type StockAnalysis,
  type InsertStockAnalysis,
  type Report,
  type InsertReport,
  users,
  submissions,
  stockAnalyses,
  reports
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createSubmission(submission: InsertSubmission): Promise<Submission>;
  getSubmission(id: string): Promise<Submission | undefined>;
  createStockAnalysis(analysis: InsertStockAnalysis): Promise<StockAnalysis>;
  getStockAnalysis(symbol: string): Promise<StockAnalysis | undefined>;
  createReport(report: InsertReport): Promise<Report>;
  getReport(id: string): Promise<Report | undefined>;
  updateReportEmailStatus(id: string, emailSent: boolean): Promise<void>;
}

export class DbStorage implements IStorage {
  private db;

  constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable must be set");
    }
    const sql = neon(process.env.DATABASE_URL);
    this.db = drizzle(sql);
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    await this.db.insert(users).values(user);
    return user;
  }

  async createSubmission(submission: InsertSubmission): Promise<Submission> {
    const id = randomUUID();
    const newSubmission = { 
      ...submission, 
      stock1: submission.stock1 || null,
      stock2: submission.stock2 || null,
      stock3: submission.stock3 || null,
      interestedStock: submission.interestedStock || null,
      mainStock: submission.mainStock || null,
      capitalAmount: submission.capitalAmount.toString(),
      id, 
      submissionTimestamp: new Date() 
    };
    await this.db.insert(submissions).values(newSubmission);
    return newSubmission as Submission;
  }

  async getSubmission(id: string): Promise<Submission | undefined> {
    const result = await this.db.select().from(submissions).where(eq(submissions.id, id)).limit(1);
    return result[0];
  }

  async createStockAnalysis(analysis: InsertStockAnalysis): Promise<StockAnalysis> {
    const id = randomUUID();
    const newAnalysis = { 
      ...analysis, 
      id, 
      createdAt: new Date(),
      realMetrics: analysis.realMetrics || null,
      dataSources: analysis.dataSources || null,
      dataTimestamp: analysis.dataTimestamp || null,
      verificationLinks: analysis.verificationLinks || null
    };
    await this.db.insert(stockAnalyses).values(newAnalysis);
    return newAnalysis as StockAnalysis;
  }

  async getStockAnalysis(symbol: string): Promise<StockAnalysis | undefined> {
    const result = await this.db.select().from(stockAnalyses).where(eq(stockAnalyses.symbol, symbol)).limit(1);
    return result[0];
  }

  async createReport(report: InsertReport): Promise<Report> {
    const id = randomUUID();
    const newReport: Report = { 
      ...report,
      emailSent: report.emailSent ?? false,
      id, 
      createdAt: new Date() 
    };
    await this.db.insert(reports).values(newReport);
    return newReport;
  }

  async getReport(id: string): Promise<Report | undefined> {
    const result = await this.db.select().from(reports).where(eq(reports.id, id)).limit(1);
    return result[0];
  }

  async updateReportEmailStatus(id: string, emailSent: boolean): Promise<void> {
    await this.db.update(reports).set({ emailSent }).where(eq(reports.id, id));
  }
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private submissions: Map<string, Submission>;
  private stockAnalyses: Map<string, StockAnalysis>;
  private reports: Map<string, Report>;

  constructor() {
    this.users = new Map();
    this.submissions = new Map();
    this.stockAnalyses = new Map();
    this.reports = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createSubmission(submission: InsertSubmission): Promise<Submission> {
    const id = randomUUID();
    const newSubmission = { 
      ...submission,
      stock1: submission.stock1 || null,
      stock2: submission.stock2 || null,
      stock3: submission.stock3 || null,
      interestedStock: submission.interestedStock || null,
      mainStock: submission.mainStock || null,
      capitalAmount: submission.capitalAmount.toString(),
      id, 
      submissionTimestamp: new Date() 
    };
    this.submissions.set(id, newSubmission as Submission);
    return newSubmission as Submission;
  }

  async getSubmission(id: string): Promise<Submission | undefined> {
    return this.submissions.get(id);
  }

  async createStockAnalysis(analysis: InsertStockAnalysis): Promise<StockAnalysis> {
    const id = randomUUID();
    const newAnalysis = { 
      ...analysis, 
      id, 
      createdAt: new Date(),
      realMetrics: analysis.realMetrics || null,
      dataSources: analysis.dataSources || null,
      dataTimestamp: analysis.dataTimestamp || null,
      verificationLinks: analysis.verificationLinks || null
    };
    this.stockAnalyses.set(analysis.symbol, newAnalysis as StockAnalysis);
    return newAnalysis as StockAnalysis;
  }

  async getStockAnalysis(symbol: string): Promise<StockAnalysis | undefined> {
    return this.stockAnalyses.get(symbol);
  }

  async createReport(report: InsertReport): Promise<Report> {
    const id = randomUUID();
    const newReport: Report = { 
      ...report,
      emailSent: report.emailSent ?? false,
      id, 
      createdAt: new Date() 
    };
    this.reports.set(id, newReport);
    return newReport;
  }

  async getReport(id: string): Promise<Report | undefined> {
    return this.reports.get(id);
  }

  async updateReportEmailStatus(id: string, emailSent: boolean): Promise<void> {
    const report = this.reports.get(id);
    if (report) {
      report.emailSent = emailSent;
      this.reports.set(id, report);
    }
  }
}

export const storage = process.env.DATABASE_URL ? new DbStorage() : new MemStorage();
