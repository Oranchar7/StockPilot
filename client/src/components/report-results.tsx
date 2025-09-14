import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  TrendingUp, 
  PieChart, 
  Mail, 
  CheckCircle, 
  AlertCircle,
  DollarSign,
  Target,
  Lightbulb,
  ArrowRight,
  Download,
  Activity,
  BarChart3,
  Brain,
  Globe,
  Zap,
  Clock,
  Users,
  AlertTriangle,
  Info
} from "lucide-react";

interface StockGradeCard {
  symbol: string;
  grade: string;
  tip: string;
}

interface AgeBasedInsights {
  ageRange: string;
  timeHorizon: {
    ageRange: string;
    timeHorizonYears: number;
    lifeStage: string;
    investmentFocus: string;
    riskCapacity: string;
  };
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

interface ReportData {
  clientEmail: string;
  capitalAmount: number;
  riskTolerance: 'conservative' | 'moderate' | 'aggressive';
  ageBasedInsights?: AgeBasedInsights;
  mainStockAnalysis: {
    symbol: string;
    companyName: string;
    grade: string;
    technicalAnalysis: string;
    fundamentals: string;
    marketTrends: string;
    economicOutlook?: string;
    verificationLinks: {
      technical: string;
      fundamentals: string;
      economicOutlook?: string;
      dataSource?: string;
    };
    recommendation: {
      action: string;
      reasoning: string;
      allocationPercentage?: number;
    };
    evidenceBasedScores?: {
      technicalScore: number;
      fundamentalScore: number;
      economicScore: number;
      overallScore: number;
    };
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
      economicIndicators?: {
        federalReserve: {
          currentFedRate: string;
          rateDirection: 'raising' | 'lowering' | 'holding';
          nextMeetingDate: string;
          rateChangeProb: string;
        };
        inflation: {
          currentCPI: string;
          coreInflation: string;
          trendDirection: 'rising' | 'falling' | 'stable';
          fedTarget: string;
        };
        economy: {
          gdpGrowthRate: string;
          unemploymentRate: string;
          jobsGrowth: string;
          consumerConfidence: string;
        };
      };
    };
    dataSources?: string[];
    dataTimestamp?: string;
  };
  secondaryStocks: StockGradeCard[];
  portfolioAllocation: {
    vtaxAllocation: number;
    spAllocation: number;
    stocksAllocation: number;
    stocks: Array<{
      symbol: string;
      percentage: number;
      dollarAmount: number;
    }>;
  };
  vtaxBenefits: string;
  sp500Benefits: string;
  actionableRecommendations: string[];
  summaryRecommendations: string;
  nextSteps: string[];
  disclaimer: string;
  stockAnalyses: Array<{
    symbol: string;
    companyName: string;
    grade: string;
    technicalAnalysis: string;
    fundamentals: string;
    marketTrends: string;
    verificationLinks: {
      technical: string;
      fundamentals: string;
    };
    recommendation: {
      action: string;
      reasoning: string;
      allocationPercentage?: number;
    };
  }>;
}

interface ReportResultsProps {
  reportData: ReportData;
  reportId: string;
  emailSent: boolean;
  onBackToForm: () => void;
}

export default function ReportResults({ reportData, reportId, emailSent, onBackToForm }: ReportResultsProps) {
  const [isEmailSending, setIsEmailSending] = useState(false);
  const { toast } = useToast();

  const sendEmailMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/send-report-email", { reportId });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "📧 Email Sent!",
        description: "Your report has been sent to your inbox.",
        duration: 5000,
      });
      setIsEmailSending(false);
    },
    onError: (error) => {
      toast({
        title: "Email Failed",
        description: error instanceof Error ? error.message : "Failed to send email. Please try again.",
        variant: "destructive",
      });
      setIsEmailSending(false);
    }
  });

  const handleSendEmail = () => {
    setIsEmailSending(true);
    sendEmailMutation.mutate();
  };

  const getGradeColor = (grade: string) => {
    switch (grade.toLowerCase()) {
      case 'a': case 'a+': case 'a-': return 'bg-green-100 text-green-800 border-green-300';
      case 'b': case 'b+': case 'b-': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'c': case 'c+': case 'c-': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'd': case 'd+': case 'd-': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'f': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-blue-500';
    if (score >= 40) return 'bg-yellow-500';
    if (score >= 20) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const ScoreBar = ({ label, score, icon }: { label: string; score: number; icon: React.ReactNode }) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {icon}
          <span className="text-sm font-medium text-foreground">{label}</span>
        </div>
        <span className="text-sm font-bold text-foreground">{score}/100</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className={`h-2 rounded-full ${getScoreColor(score)} transition-all duration-300`}
          style={{ width: `${score}%` }}
        ></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            🎉 Your Personalized Portfolio Report is Ready!
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Here's your custom investment analysis with actionable recommendations in plain English.
          </p>
          
          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4 mt-6">
            {!emailSent && (
              <Button 
                onClick={handleSendEmail}
                disabled={isEmailSending}
                className="bg-primary hover:bg-primary/90"
                data-testid="button-send-email"
              >
                {isEmailSending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4 mr-2" />
                    Send to My Email
                  </>
                )}
              </Button>
            )}
            {emailSent && (
              <div className="flex items-center text-green-600 bg-green-50 px-4 py-2 rounded-lg">
                <CheckCircle className="h-4 w-4 mr-2" />
                <span className="text-sm font-medium">Already sent to your email!</span>
              </div>
            )}
            <Button 
              variant="outline" 
              onClick={onBackToForm}
              data-testid="button-new-report"
            >
              Generate New Report
            </Button>
          </div>
        </div>

        {/* Age-Based Insights Section - NEW */}
        {reportData.ageBasedInsights && (
          <Card className="mb-8 border-2 border-blue-200 bg-blue-50/30 dark:bg-blue-950/20">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <CardTitle className="text-xl" data-testid="age-insights-title">
                    Age-Based Investment Profile ({reportData.ageBasedInsights.ageRange})
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Personalized recommendations for your {reportData.ageBasedInsights.timeHorizon.lifeStage} stage
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Time Horizon Profile */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg border" data-testid="time-horizon-profile">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Clock className="h-5 w-5 text-green-600 mr-2" />
                    <span className="text-sm font-medium text-muted-foreground">Time Horizon</span>
                  </div>
                  <div className="text-2xl font-bold text-foreground" data-testid="text-time-horizon">
                    {reportData.ageBasedInsights.timeHorizon.timeHorizonYears} years
                  </div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-sm font-medium text-muted-foreground">Life Stage</span>
                  </div>
                  <div className="text-lg font-semibold text-foreground" data-testid="text-life-stage">
                    {reportData.ageBasedInsights.timeHorizon.lifeStage}
                  </div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Target className="h-5 w-5 text-purple-600 mr-2" />
                    <span className="text-sm font-medium text-muted-foreground">Focus</span>
                  </div>
                  <div className="text-sm font-semibold text-foreground" data-testid="text-investment-focus">
                    {reportData.ageBasedInsights.timeHorizon.investmentFocus}
                  </div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Activity className="h-5 w-5 text-orange-600 mr-2" />
                    <span className="text-sm font-medium text-muted-foreground">Risk Capacity</span>
                  </div>
                  <div className="text-lg font-semibold text-foreground capitalize" data-testid="text-risk-capacity">
                    {reportData.ageBasedInsights.timeHorizon.riskCapacity}
                  </div>
                </div>
              </div>

              {/* Risk Tolerance Validation */}
              {!reportData.ageBasedInsights.riskToleranceValidation.isAppropriate && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4" data-testid="risk-tolerance-warning">
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2" data-testid="warning-title">
                        Age-Risk Alignment Notice
                      </h4>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-2" data-testid="warning-message">
                        {reportData.ageBasedInsights.riskToleranceValidation.warning}
                      </p>
                      {reportData.ageBasedInsights.riskToleranceValidation.recommendation && (
                        <p className="text-sm text-yellow-800 dark:text-yellow-200 font-medium" data-testid="warning-recommendation">
                          💡 Recommendation: {reportData.ageBasedInsights.riskToleranceValidation.recommendation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {reportData.ageBasedInsights.riskToleranceValidation.isAppropriate && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4" data-testid="risk-tolerance-appropriate">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                    <p className="text-sm text-green-700 dark:text-green-300 font-medium" data-testid="appropriate-message">
                      Your {reportData.riskTolerance} risk tolerance aligns well with your age range and time horizon.
                    </p>
                  </div>
                </div>
              )}

              {/* Age-Adjusted Allocation Explanation */}
              {reportData.ageBasedInsights.ageAdjustedAllocation.adjustments.length > 0 && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4" data-testid="allocation-adjustments">
                  <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-3 flex items-center" data-testid="adjustments-title">
                    <PieChart className="h-4 w-4 mr-2" />
                    Portfolio Adjustments for Your Age
                  </h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mb-3" data-testid="adjustments-reasoning">
                    {reportData.ageBasedInsights.ageAdjustedAllocation.reasoning}
                  </p>
                  <ul className="space-y-2">
                    {reportData.ageBasedInsights.ageAdjustedAllocation.adjustments.map((adjustment, index) => (
                      <li key={index} className="flex items-start space-x-2" data-testid={`adjustment-${index}`}>
                        <ArrowRight className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-blue-700 dark:text-blue-300">{adjustment}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Life-Stage Guidance */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-gray-800 border rounded-lg p-4" data-testid="primary-focus-card">
                  <h5 className="font-semibold text-foreground mb-2 flex items-center">
                    <Target className="h-4 w-4 mr-2 text-green-600" />
                    Primary Focus
                  </h5>
                  <p className="text-sm text-muted-foreground" data-testid="primary-focus-text">
                    {reportData.ageBasedInsights.lifeStageGuidance.primaryFocus}
                  </p>
                </div>
                <div className="bg-white dark:bg-gray-800 border rounded-lg p-4" data-testid="key-considerations-card">
                  <h5 className="font-semibold text-foreground mb-2 flex items-center">
                    <Lightbulb className="h-4 w-4 mr-2 text-blue-600" />
                    Key Considerations
                  </h5>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {reportData.ageBasedInsights.lifeStageGuidance.keyConsiderations.slice(0, 3).map((consideration, index) => (
                      <li key={index} className="flex items-start space-x-1" data-testid={`consideration-${index}`}>
                        <span className="text-blue-600 font-bold mt-0.5">•</span>
                        <span>{consideration}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white dark:bg-gray-800 border rounded-lg p-4" data-testid="common-mistakes-card">
                  <h5 className="font-semibold text-foreground mb-2 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2 text-orange-600" />
                    Common Mistakes
                  </h5>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {reportData.ageBasedInsights.lifeStageGuidance.commonMistakes.slice(0, 3).map((mistake, index) => (
                      <li key={index} className="flex items-start space-x-1" data-testid={`mistake-${index}`}>
                        <span className="text-orange-600 font-bold mt-0.5">⚠</span>
                        <span>{mistake}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stock Analysis Grade */}
        <Card className="mb-8">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center space-x-4">
              <div className="text-4xl font-bold text-muted-foreground">
                {reportData.mainStockAnalysis.symbol}
              </div>
              <Badge 
                className={`text-2xl px-4 py-2 font-bold border-2 ${getGradeColor(reportData.mainStockAnalysis.grade)}`}
                data-testid={`grade-${reportData.mainStockAnalysis.grade.toLowerCase()}`}
              >
                Grade: {reportData.mainStockAnalysis.grade}
              </Badge>
            </div>
            <CardTitle className="text-2xl">Stock Analysis Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <p className="text-lg text-muted-foreground">
                {reportData.mainStockAnalysis.companyName} - {reportData.mainStockAnalysis.marketTrends}
              </p>
            </div>
            
            {/* Evidence-Based Analysis Scores */}
            {reportData.mainStockAnalysis.evidenceBasedScores && (
              <div className="mb-6">
                <h4 className="font-semibold text-foreground mb-4 flex items-center">
                  <Brain className="h-4 w-4 mr-2 text-primary" />
                  Evidence-Based Analysis Scores
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <ScoreBar 
                    label="Technical" 
                    score={reportData.mainStockAnalysis.evidenceBasedScores.technicalScore} 
                    icon={<TrendingUp className="h-4 w-4 text-blue-600" />}
                  />
                  <ScoreBar 
                    label="Fundamental" 
                    score={reportData.mainStockAnalysis.evidenceBasedScores.fundamentalScore} 
                    icon={<DollarSign className="h-4 w-4 text-green-600" />}
                  />
                  <ScoreBar 
                    label="Economic" 
                    score={reportData.mainStockAnalysis.evidenceBasedScores.economicScore} 
                    icon={<Globe className="h-4 w-4 text-purple-600" />}
                  />
                  <ScoreBar 
                    label="Overall" 
                    score={reportData.mainStockAnalysis.evidenceBasedScores.overallScore} 
                    icon={<Zap className="h-4 w-4 text-orange-600" />}
                  />
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <h4 className="font-semibold text-foreground flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2 text-primary" />
                  Technical Analysis
                </h4>
                <p className="text-sm text-muted-foreground">
                  {reportData.mainStockAnalysis.technicalAnalysis}
                </p>
                
                {/* Display real technical indicators if available */}
                {reportData.mainStockAnalysis.realMetrics?.technicalIndicators && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <h5 className="font-medium text-blue-900 mb-2">📊 Real Technical Data</h5>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div><strong>RSI:</strong> {reportData.mainStockAnalysis.realMetrics.technicalIndicators.rsi}</div>
                      <div><strong>20-day SMA:</strong> ${reportData.mainStockAnalysis.realMetrics.technicalIndicators.sma20}</div>
                      <div><strong>50-day SMA:</strong> ${reportData.mainStockAnalysis.realMetrics.technicalIndicators.sma50}</div>
                      <div><strong>MACD:</strong> {reportData.mainStockAnalysis.realMetrics.technicalIndicators.macd.value}</div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-foreground flex items-center">
                  <DollarSign className="h-4 w-4 mr-2 text-primary" />
                  Fundamentals
                </h4>
                <p className="text-sm text-muted-foreground">
                  {reportData.mainStockAnalysis.fundamentals}
                </p>
                
                {/* Display real fundamental data if available */}
                {reportData.mainStockAnalysis.realMetrics?.fundamentalData && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <h5 className="font-medium text-green-900 mb-2">💰 Real Financial Data</h5>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div><strong>Market Cap:</strong> {reportData.mainStockAnalysis.realMetrics.fundamentalData.marketCap}</div>
                      <div><strong>P/E Ratio:</strong> {reportData.mainStockAnalysis.realMetrics.fundamentalData.peRatio}</div>
                      <div><strong>Revenue:</strong> {reportData.mainStockAnalysis.realMetrics.fundamentalData.revenue}</div>
                      <div><strong>EPS:</strong> ${reportData.mainStockAnalysis.realMetrics.fundamentalData.eps}</div>
                      <div><strong>Profit Margin:</strong> {reportData.mainStockAnalysis.realMetrics.fundamentalData.profitMargin}</div>
                      <div><strong>Dividend Yield:</strong> {reportData.mainStockAnalysis.realMetrics.fundamentalData.dividendYield}</div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Economic Outlook Section */}
              <div className="space-y-3">
                <h4 className="font-semibold text-foreground flex items-center">
                  <Globe className="h-4 w-4 mr-2 text-primary" />
                  Economic Outlook
                </h4>
                <p className="text-sm text-muted-foreground">
                  {reportData.mainStockAnalysis.economicOutlook || 'Economic analysis based on current market conditions and federal monetary policy.'}
                </p>
                
                {/* Display economic indicators if available */}
                {reportData.mainStockAnalysis.realMetrics?.economicIndicators && (
                  <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <h5 className="font-medium text-purple-900 mb-2">📊 Economic Indicators</h5>
                    <div className="space-y-2 text-xs">
                      <div className="grid grid-cols-2 gap-2">
                        <div><strong>Fed Rate:</strong> {reportData.mainStockAnalysis.realMetrics.economicIndicators.federalReserve.currentFedRate}</div>
                        <div><strong>Rate Direction:</strong> {reportData.mainStockAnalysis.realMetrics.economicIndicators.federalReserve.rateDirection}</div>
                        <div><strong>Inflation (CPI):</strong> {reportData.mainStockAnalysis.realMetrics.economicIndicators.inflation.currentCPI}</div>
                        <div><strong>GDP Growth:</strong> {reportData.mainStockAnalysis.realMetrics.economicIndicators.economy.gdpGrowthRate}</div>
                        <div><strong>Unemployment:</strong> {reportData.mainStockAnalysis.realMetrics.economicIndicators.economy.unemploymentRate}</div>
                        <div><strong>Consumer Confidence:</strong> {reportData.mainStockAnalysis.realMetrics.economicIndicators.economy.consumerConfidence}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Data Sources and Timestamp */}
            {reportData.mainStockAnalysis.dataSources && reportData.mainStockAnalysis.dataTimestamp && (
              <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <h5 className="font-medium text-gray-900 mb-2 flex items-center">
                  <Activity className="h-4 w-4 mr-2 text-primary" />
                  🤖 AI-Powered Data Verification
                </h5>
                <div className="text-xs text-gray-600 space-y-1">
                  <div><strong>Data Sources:</strong> {reportData.mainStockAnalysis.dataSources.join(', ')}</div>
                  <div><strong>Analysis Generated:</strong> {new Date(reportData.mainStockAnalysis.dataTimestamp).toLocaleString()}</div>
                  <div className="mt-2 text-xs text-blue-600 font-medium">✨ Powered by advanced AI financial analysis with real-time market data integration</div>
                </div>
              </div>
            )}

            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
              <h4 className="font-semibold text-foreground mb-2 flex items-center">
                <Target className="h-4 w-4 mr-2 text-primary" />
                🎯 Our AI Recommendation: {reportData.mainStockAnalysis.recommendation.action}
              </h4>
              <p className="text-sm text-muted-foreground">
                {reportData.mainStockAnalysis.recommendation.reasoning}
              </p>
              {reportData.mainStockAnalysis.evidenceBasedScores && (
                <div className="mt-3 text-xs text-primary font-medium">
                  📊 Based on comprehensive analysis with {reportData.mainStockAnalysis.evidenceBasedScores.overallScore}/100 overall confidence score
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Secondary Stocks - Grade Cards */}
        {reportData.secondaryStocks && reportData.secondaryStocks.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lightbulb className="h-6 w-6 text-primary" />
                <span>Your Other Holdings</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {reportData.secondaryStocks.map((stock) => (
                  <div key={stock.symbol} className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-foreground text-lg">{stock.symbol}</h4>
                      <Badge 
                        className={`${getGradeColor(stock.grade)} border`} 
                        variant="outline"
                        data-testid={`badge-secondary-grade-${stock.symbol}`}
                      >
                        {stock.grade}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground text-sm" data-testid={`tip-secondary-${stock.symbol}`}>
                      {stock.tip}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Portfolio Allocation */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="h-5 w-5 mr-2 text-primary" />
              Your Personalized Portfolio Allocation
              {reportData.ageBasedInsights && (
                <Badge variant="secondary" className="ml-3" data-testid="age-adjusted-badge">
                  Age-Adjusted for {reportData.ageBasedInsights.ageRange}
                </Badge>
              )}
            </CardTitle>
            <p className="text-muted-foreground">
              Based on your ${reportData.capitalAmount.toLocaleString()} investment
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reportData.portfolioAllocation.vtaxAllocation > 0 && (
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <div>
                    <div className="font-medium">VTIAX (Global Index Fund)</div>
                    <div className="text-sm text-muted-foreground">{reportData.vtaxBenefits}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{reportData.portfolioAllocation.vtaxAllocation}%</div>
                    <div className="text-sm text-muted-foreground">
                      ${((reportData.portfolioAllocation.vtaxAllocation / 100) * reportData.capitalAmount).toLocaleString()}
                    </div>
                  </div>
                </div>
              )}
              
              {reportData.portfolioAllocation.spAllocation > 0 && (
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <div>
                    <div className="font-medium">S&P 500 Index</div>
                    <div className="text-sm text-muted-foreground">{reportData.sp500Benefits}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{reportData.portfolioAllocation.spAllocation}%</div>
                    <div className="text-sm text-muted-foreground">
                      ${((reportData.portfolioAllocation.spAllocation / 100) * reportData.capitalAmount).toLocaleString()}
                    </div>
                  </div>
                </div>
              )}

              {reportData.portfolioAllocation.stocks && reportData.portfolioAllocation.stocks.length > 0 && (
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                  <div>
                    <div className="font-medium">Individual Stocks</div>
                    <div className="text-sm text-muted-foreground">
                      {reportData.portfolioAllocation.stocks.map(stock => 
                        `${stock.symbol}: ${stock.percentage}%`
                      ).join(' • ')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">
                      {reportData.portfolioAllocation.stocksAllocation}%
                    </div>
                    <div className="text-sm text-muted-foreground">
                      ${reportData.portfolioAllocation.stocks.reduce((sum, stock) => sum + stock.dollarAmount, 0).toLocaleString()}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Actionable Recommendations */}
        {reportData.actionableRecommendations && reportData.actionableRecommendations.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="h-5 w-5 mr-2 text-primary" />
                Actionable Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {reportData.actionableRecommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start p-3 bg-primary/5 border border-primary/20 rounded-lg">
                    <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-medium mr-3 mt-0.5 flex-shrink-0">
                      {index + 1}
                    </span>
                    <p className="text-sm text-foreground" data-testid={`recommendation-${index}`}>
                      {recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Summary & Next Steps */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Lightbulb className="h-5 w-5 mr-2 text-primary" />
                Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                {reportData.summaryRecommendations}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ArrowRight className="h-5 w-5 mr-2 text-primary" />
                Your Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {reportData.nextSteps.map((step, index) => (
                  <li key={index} className="flex items-start">
                    <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-medium mr-2 mt-0.5">
                      {index + 1}
                    </span>
                    <span className="text-sm text-muted-foreground">{step}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Disclaimer */}
        <Card className="bg-muted/30">
          <CardContent className="p-4">
            <div className="flex items-start">
              <AlertCircle className="h-4 w-4 text-muted-foreground mr-2 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-muted-foreground">
                {reportData.disclaimer}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}