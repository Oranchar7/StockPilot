import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertSubmissionSchema } from "@shared/schema";
import { ChartLine, Clock, Lightbulb, Check, Loader2, TrendingUp, DollarSign } from "lucide-react";
import { z } from "zod";
import ReportResults from "./report-results";
import LimitedSpotsBanner from "./limited-spots-banner";

// Popular stock symbols for dropdown options (sorted alphabetically)
const POPULAR_STOCKS = [
  { symbol: "AAPL", name: "Apple Inc." },
  { symbol: "ABBV", name: "AbbVie Inc." },
  { symbol: "ABT", name: "Abbott Laboratories" },
  { symbol: "ACN", name: "Accenture plc" },
  { symbol: "ADBE", name: "Adobe Inc." },
  { symbol: "ADI", name: "Analog Devices Inc." },
  { symbol: "AMD", name: "Advanced Micro Devices Inc." },
  { symbol: "AMAT", name: "Applied Materials Inc." },
  { symbol: "AMZN", name: "Amazon.com Inc." },
  { symbol: "AON", name: "Aon plc" },
  { symbol: "APD", name: "Air Products and Chemicals Inc." },
  { symbol: "ATVI", name: "Activision Blizzard Inc." },
  { symbol: "AVGO", name: "Broadcom Inc." },
  { symbol: "AXP", name: "American Express Company" },
  { symbol: "BAC", name: "Bank of America Corp." },
  { symbol: "BKNG", name: "Booking Holdings Inc." },
  { symbol: "BLK", name: "BlackRock Inc." },
  { symbol: "BMY", name: "Bristol-Myers Squibb Company" },
  { symbol: "BSX", name: "Boston Scientific Corporation" },
  { symbol: "CAT", name: "Caterpillar Inc." },
  { symbol: "CB", name: "Chubb Limited" },
  { symbol: "CHTR", name: "Charter Communications Inc." },
  { symbol: "CI", name: "Cigna Corporation" },
  { symbol: "CL", name: "Colgate-Palmolive Company" },
  { symbol: "CME", name: "CME Group Inc." },
  { symbol: "COST", name: "Costco Wholesale Corporation" },
  { symbol: "CRM", name: "Salesforce Inc." },
  { symbol: "CSCO", name: "Cisco Systems Inc." },
  { symbol: "CSX", name: "CSX Corporation" },
  { symbol: "CVX", name: "Chevron Corporation" },
  { symbol: "DE", name: "Deere & Company" },
  { symbol: "DG", name: "Dollar General Corporation" },
  { symbol: "DHR", name: "Danaher Corporation" },
  { symbol: "DUK", name: "Duke Energy Corporation" },
  { symbol: "ECL", name: "Ecolab Inc." },
  { symbol: "EL", name: "The Estée Lauder Companies Inc." },
  { symbol: "EMR", name: "Emerson Electric Co." },
  { symbol: "EQIX", name: "Equinix Inc." },
  { symbol: "FCX", name: "Freeport-McMoRan Inc." },
  { symbol: "FDX", name: "FedEx Corporation" },
  { symbol: "FISV", name: "Fiserv Inc." },
  { symbol: "GD", name: "General Dynamics Corporation" },
  { symbol: "GILD", name: "Gilead Sciences Inc." },
  { symbol: "GOOGL", name: "Alphabet Inc. (Google)" },
  { symbol: "GS", name: "The Goldman Sachs Group Inc." },
  { symbol: "HD", name: "The Home Depot Inc." },
  { symbol: "HON", name: "Honeywell International Inc." },
  { symbol: "HUM", name: "Humana Inc." },
  { symbol: "IBM", name: "International Business Machines Corp." },
  { symbol: "ICE", name: "Intercontinental Exchange Inc." },
  { symbol: "INTC", name: "Intel Corporation" },
  { symbol: "INTU", name: "Intuit Inc." },
  { symbol: "ISRG", name: "Intuitive Surgical Inc." },
  { symbol: "ITW", name: "Illinois Tool Works Inc." },
  { symbol: "JNJ", name: "Johnson & Johnson" },
  { symbol: "JPM", name: "JPMorgan Chase & Co." },
  { symbol: "KLAC", name: "KLA Corporation" },
  { symbol: "KO", name: "The Coca-Cola Company" },
  { symbol: "LRCX", name: "Lam Research Corporation" },
  { symbol: "MA", name: "Mastercard Inc." },
  { symbol: "MCD", name: "McDonald's Corporation" },
  { symbol: "MCO", name: "Moody's Corporation" },
  { symbol: "MDLZ", name: "Mondelez International Inc." },
  { symbol: "MRK", name: "Merck & Co. Inc." },
  { symbol: "MSFT", name: "Microsoft Corporation" },
  { symbol: "META", name: "Meta Platforms Inc. (Facebook)" },
  { symbol: "MMC", name: "Marsh & McLennan Companies Inc." },
  { symbol: "MMM", name: "3M Company" },
  { symbol: "MO", name: "Altria Group Inc." },
  { symbol: "NEE", name: "NextEra Energy Inc." },
  { symbol: "NFLX", name: "Netflix Inc." },
  { symbol: "NOC", name: "Northrop Grumman Corporation" },
  { symbol: "NOW", name: "ServiceNow Inc." },
  { symbol: "NSC", name: "Norfolk Southern Corporation" },
  { symbol: "NVDA", name: "NVIDIA Corporation" },
  { symbol: "ORCL", name: "Oracle Corporation" },
  { symbol: "PEP", name: "PepsiCo Inc." },
  { symbol: "PFE", name: "Pfizer Inc." },
  { symbol: "PG", name: "Procter & Gamble Co." },
  { symbol: "PLD", name: "Prologis Inc." },
  { symbol: "PM", name: "Philip Morris International Inc." },
  { symbol: "PSA", name: "Public Storage" },
  { symbol: "PYPL", name: "PayPal Holdings Inc." },
  { symbol: "QCOM", name: "QUALCOMM Inc." },
  { symbol: "REGN", name: "Regeneron Pharmaceuticals Inc." },
  { symbol: "RTX", name: "Raytheon Technologies Corp." },
  { symbol: "SBUX", name: "Starbucks Corporation" },
  { symbol: "SHW", name: "The Sherwin-Williams Company" },
  { symbol: "SO", name: "The Southern Company" },
  { symbol: "SPGI", name: "S&P Global Inc." },
  { symbol: "SYK", name: "Stryker Corporation" },
  { symbol: "TFC", name: "Truist Financial Corporation" },
  { symbol: "TGT", name: "Target Corporation" },
  { symbol: "TJX", name: "The TJX Companies Inc." },
  { symbol: "TMO", name: "Thermo Fisher Scientific Inc." },
  { symbol: "TMUS", name: "T-Mobile US Inc." },
  { symbol: "TSLA", name: "Tesla Inc." },
  { symbol: "TXN", name: "Texas Instruments Inc." },
  { symbol: "UBER", name: "Uber Technologies Inc." },
  { symbol: "UNH", name: "UnitedHealth Group Inc." },
  { symbol: "UPS", name: "United Parcel Service Inc." },
  { symbol: "USB", name: "U.S. Bancorp" },
  { symbol: "V", name: "Visa Inc." },
  { symbol: "VZ", name: "Verizon Communications Inc." },
  { symbol: "WFC", name: "Wells Fargo & Company" },
  { symbol: "WM", name: "Waste Management Inc." },
  { symbol: "WMT", name: "Walmart Inc." },
  { symbol: "XOM", name: "Exxon Mobil Corporation" },
  { symbol: "ZTS", name: "Zoetis Inc." }
];

const formSchema = insertSubmissionSchema.extend({
  email: z.string().email("Please enter a valid email address"),
  capitalAmount: z.string()
    .min(1, "Please enter your investment amount")
    .regex(/^\d+(\.\d{1,2})?$/, "Please enter a valid dollar amount")
    .refine((val) => parseFloat(val) >= 100, "Minimum investment amount is $100"),
  riskTolerance: z.enum(["conservative", "moderate", "aggressive"], {
    required_error: "Please select your risk tolerance"
  }),
  ageRange: z.enum(["18-25", "26-35", "36-45", "46-55", "56-65", "65+"], {
    required_error: "Please select your age range"
  }),
  interestedStock: z.string().transform((val) => val.trim().toUpperCase())
}).superRefine((data, ctx) => {
  if (data.ownsStocks) {
    if (!data.stock1 || data.stock1.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please specify a stock for analysis",
        path: ["stock1"]
      });
    }
  } else {
    if (!data.interestedStock || data.interestedStock.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please specify a stock for analysis",
        path: ["interestedStock"]
      });
    }
  }
});

type FormData = z.infer<typeof formSchema>;

export default function PortfolioForm() {
  const [progress, setProgress] = useState(0);
  const [isSubmitSuccess, setIsSubmitSuccess] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [reportId, setReportId] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [loadingStage, setLoadingStage] = useState<"analyzing" | "generating">("analyzing");
  const { toast } = useToast();
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      capitalAmount: "",
      ownsStocks: false,
      stock1: "",
      stock2: "",
      stock3: "",
      interestedStock: "",
      mainStock: "",
      riskTolerance: undefined,
      ageRange: undefined
    }
  });

  const { watch, setValue } = form;
  const watchedValues = watch();

  // Calculate progress
  const calculateProgress = () => {
    let progress = 0;
    if (watchedValues.email) progress += 17;
    if (watchedValues.capitalAmount) progress += 17;
    if (watchedValues.ownsStocks !== undefined) progress += 16;
    if (watchedValues.ownsStocks && watchedValues.stock1) progress += 17;
    if (!watchedValues.ownsStocks && watchedValues.interestedStock) progress += 17;
    if (watchedValues.riskTolerance) progress += 16;
    if (watchedValues.ageRange) progress += 17;
    return Math.min(progress, 100);
  };

  // Update progress when form changes
  useEffect(() => {
    const newProgress = calculateProgress();
    setProgress(newProgress);
  }, [watchedValues]);

  const submitMutation = useMutation({
    mutationFn: async (data: FormData) => {
      // Reset loading stage to analyzing when starting
      setLoadingStage("analyzing");
      
      // After 3 seconds, switch to generating stage
      setTimeout(() => {
        setLoadingStage("generating");
      }, 3000);
      
      const response = await apiRequest("POST", "/api/submit-portfolio", data);
      return response.json();
    },
    onSuccess: (data) => {
      // Store report data for display
      setReportData(data.reportData);
      setReportId(data.reportId);
      setEmailSent(data.emailSent || false);
      setIsSubmitSuccess(true);
      
      // Success toast
      toast({
        title: "🎉 Report Generated!",
        description: "Your personalized stock analysis is ready below.",
        duration: 4000,
      });
      
      // Scroll to results
      setTimeout(() => {
        document.getElementById('report-results')?.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    },
    onError: (error) => {
      // Reset loading stage on error
      setLoadingStage("analyzing");
      toast({
        title: "Report Generation Failed",
        description: error instanceof Error ? error.message : "Unable to generate your report. Please try again.",
        variant: "destructive",
        duration: 6000,
      });
    }
  });

  const onSubmit = (data: FormData) => {
    submitMutation.mutate(data);
  };

  // Get stocks for main stock dropdown
  const getStockOptions = () => {
    const stocks = [];
    if (watchedValues.stock1) stocks.push(watchedValues.stock1);
    if (watchedValues.stock2) stocks.push(watchedValues.stock2);
    if (watchedValues.stock3) stocks.push(watchedValues.stock3);
    return stocks;
  };

  const showMainStockSelect = watchedValues.ownsStocks && getStockOptions().length > 1;

  const handleBackToForm = () => {
    setIsSubmitSuccess(false);
    setReportData(null);
    setReportId("");
    setEmailSent(false);
    form.reset();
    setProgress(0);
  };

  // Show loading animation while submitting
  if (submitMutation.isPending) {
    if (loadingStage === "analyzing") {
      return (
        <section className="py-16 bg-muted/20" id="loading-section">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Card className="p-8">
              <CardContent className="space-y-6">
                <div className="flex justify-center">
                  <div className="relative">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                      <Loader2 className="w-10 h-10 text-primary animate-spin" />
                    </div>
                    <div className="absolute -inset-2 rounded-full border-2 border-primary/20 animate-pulse"></div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-foreground">Analyzing Your Portfolio</h3>
                  <p className="text-muted-foreground">Our AI is examining market data and crunching the numbers...</p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 text-left bg-muted/50 p-3 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-green-500 animate-bounce" />
                    <span className="text-sm">Running technical analysis on your stocks</span>
                  </div>
                  <div className="flex items-center space-x-3 text-left bg-muted/50 p-3 rounded-lg">
                    <DollarSign className="w-5 h-5 text-blue-500 animate-pulse" />
                    <span className="text-sm">Calculating optimal portfolio allocation</span>
                  </div>
                  <div className="flex items-center space-x-3 text-left bg-muted/50 p-3 rounded-lg">
                    <ChartLine className="w-5 h-5 text-purple-500 animate-bounce delay-100" />
                    <span className="text-sm">Evaluating market conditions</span>
                  </div>
                </div>
                
                <div className="text-xs text-muted-foreground">
                  ⏱️ Analysis in progress...
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      );
    } else {
      // Generating stage - sleeker animation
      return (
        <section className="py-16 bg-gradient-to-br from-blue-50 to-indigo-100" id="generating-section">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Card className="p-10 shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="space-y-8">
                <div className="flex justify-center">
                  <div className="relative">
                    {/* Sleek multi-ring animation */}
                    <div className="w-24 h-24 relative">
                      <div className="absolute inset-0 rounded-full border-4 border-gradient-to-r from-blue-400 to-purple-600 animate-spin"></div>
                      <div className="absolute inset-2 rounded-full border-4 border-gradient-to-r from-green-400 to-blue-500 animate-spin animation-delay-150" style={{animationDirection: 'reverse'}}></div>
                      <div className="absolute inset-4 rounded-full border-4 border-gradient-to-r from-purple-400 to-pink-500 animate-spin animation-delay-300"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full animate-pulse"></div>
                      </div>
                    </div>
                    {/* Floating particles */}
                    <div className="absolute -top-2 -left-2 w-2 h-2 bg-blue-400 rounded-full animate-bounce animation-delay-100"></div>
                    <div className="absolute -top-1 -right-3 w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce animation-delay-200"></div>
                    <div className="absolute -bottom-2 -left-3 w-1 h-1 bg-green-400 rounded-full animate-bounce animation-delay-300"></div>
                    <div className="absolute -bottom-1 -right-2 w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce animation-delay-400"></div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h3 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Generating Your Personalized Report
                  </h3>
                  <p className="text-lg text-gray-600">
                    Crafting your custom investment strategy with AI precision...
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 text-left bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-xl border border-blue-200">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">✨</span>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800">Creating your stock grades</div>
                      <div className="text-sm text-gray-600">A-F ratings for clear decision making</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-left bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-xl border border-green-200">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">💰</span>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800">Building your allocation plan</div>
                      <div className="text-sm text-gray-600">Exact dollar amounts for each investment</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-left bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">🎯</span>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800">Personalizing for your profile</div>
                      <div className="text-sm text-gray-600">Tailored to your age and risk tolerance</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-xl border border-yellow-200">
                  <div className="flex items-center justify-center space-x-2 text-yellow-800">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                    <span className="font-medium">Almost ready... finalizing your report</span>
                    <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse animation-delay-300"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      );
    }
  }

  // Show results if report is ready
  if (isSubmitSuccess && reportData && reportId) {
    return (
      <ReportResults 
        reportData={reportData}
        reportId={reportId}
        emailSent={emailSent}
        onBackToForm={handleBackToForm}
      />
    );
  }

  return (
    <section className="py-12 lg:py-16" id="form-section">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="shadow-lg border border-border">
          <CardContent className="p-6 lg:p-8">
            <div className="mb-8">
              <div className="mb-4">
                <h3 className="text-2xl font-bold text-foreground mb-2">Let's Build Your Personalized Report</h3>
                <LimitedSpotsBanner 
                  variant="destructive" 
                  align="left" 
                  className="mb-0"
                  data-testid="badge-form-limited"
                />
              </div>
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">Progress</span>
                  <span className="text-sm font-medium">{progress}% complete</span>
                </div>
                <Progress value={progress} className="w-full" />
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Takes just 2 minutes • Get your report instantly
              </p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Email Field */}
              <div className="space-y-2">
                <Label htmlFor="email">
                  What's your email? <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  data-testid="input-email"
                  {...form.register("email", {
                    onChange: () => setProgress(calculateProgress())
                  })}
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  We'll send your personalized report here (no spam, ever)
                </p>
              </div>

              {/* Capital Amount */}
              <div className="space-y-2">
                <Label htmlFor="capitalAmount">
                  How much are you looking to invest? <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="capitalAmount"
                    type="text"
                    placeholder="Enter amount in USD"
                    className="pl-7"
                    data-testid="input-capital-amount"
                    {...form.register("capitalAmount", {
                      onChange: () => setProgress(calculateProgress())
                    })}
                  />
                </div>
                {form.formState.errors.capitalAmount && (
                  <p className="text-sm text-destructive">{form.formState.errors.capitalAmount.message}</p>
                )}
                <p className="text-sm text-muted-foreground">
                  Don't worry, this is just for planning your portfolio allocation (minimum $100)
                </p>
              </div>

              {/* Age Range */}
              <div className="space-y-3">
                <Label>
                  What's your age range? <span className="text-destructive">*</span>
                </Label>
                <p className="text-sm text-muted-foreground">
                  Your age helps us recommend investments that match your time horizon and life stage.
                </p>
                <RadioGroup
                  value={watchedValues.ageRange || ""}
                  onValueChange={(value) => {
                    setValue("ageRange", value as "18-25" | "26-35" | "36-45" | "46-55" | "56-65" | "65+");
                    setProgress(calculateProgress());
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                >
                  <Label 
                    htmlFor="18-25" 
                    className="flex flex-col p-3 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-age-18-25"
                  >
                    <RadioGroupItem value="18-25" id="18-25" className="mb-1 self-start" />
                    <div className="font-medium text-sm">18-25</div>
                    <div className="text-xs text-muted-foreground">Building wealth, long time horizon</div>
                  </Label>
                  <Label 
                    htmlFor="26-35" 
                    className="flex flex-col p-3 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-age-26-35"
                  >
                    <RadioGroupItem value="26-35" id="26-35" className="mb-1 self-start" />
                    <div className="font-medium text-sm">26-35</div>
                    <div className="text-xs text-muted-foreground">Career growth, maximizing returns</div>
                  </Label>
                  <Label 
                    htmlFor="36-45" 
                    className="flex flex-col p-3 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-age-36-45"
                  >
                    <RadioGroupItem value="36-45" id="36-45" className="mb-1 self-start" />
                    <div className="font-medium text-sm">36-45</div>
                    <div className="text-xs text-muted-foreground">Peak earning years, balancing growth</div>
                  </Label>
                  <Label 
                    htmlFor="46-55" 
                    className="flex flex-col p-3 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-age-46-55"
                  >
                    <RadioGroupItem value="46-55" id="46-55" className="mb-1 self-start" />
                    <div className="font-medium text-sm">46-55</div>
                    <div className="text-xs text-muted-foreground">Pre-retirement, preserving capital</div>
                  </Label>
                  <Label 
                    htmlFor="56-65" 
                    className="flex flex-col p-3 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-age-56-65"
                  >
                    <RadioGroupItem value="56-65" id="56-65" className="mb-1 self-start" />
                    <div className="font-medium text-sm">56-65</div>
                    <div className="text-xs text-muted-foreground">Nearing retirement, income focus</div>
                  </Label>
                  <Label 
                    htmlFor="65+" 
                    className="flex flex-col p-3 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-age-65-plus"
                  >
                    <RadioGroupItem value="65+" id="65+" className="mb-1 self-start" />
                    <div className="font-medium text-sm">65+</div>
                    <div className="text-xs text-muted-foreground">Retirement, steady income priority</div>
                  </Label>
                </RadioGroup>
                {form.formState.errors.ageRange && (
                  <p className="text-sm text-destructive">{form.formState.errors.ageRange.message}</p>
                )}
              </div>

              {/* Stock Ownership */}
              <div className="space-y-3">
                <Label>
                  Do you already own any individual stocks? <span className="text-destructive">*</span>
                </Label>
                <p className="text-sm text-muted-foreground mb-3">
                  This helps us personalize your report. Don't worry if you don't have any yet!
                </p>
                <RadioGroup
                  value={watchedValues.ownsStocks?.toString()}
                  onValueChange={(value) => {
                    setValue("ownsStocks", value === "true");
                    setProgress(calculateProgress());
                  }}
                  className="grid grid-cols-2 gap-3"
                >
                  <Label 
                    htmlFor="owns-yes" 
                    className="flex items-center p-4 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-owns-stocks-yes"
                  >
                    <RadioGroupItem value="true" id="owns-yes" className="mr-3" />
                    <div>
                      <div className="font-medium">Yes, I own stocks</div>
                      <div className="text-sm text-muted-foreground">Tell me about them</div>
                    </div>
                  </Label>
                  <Label 
                    htmlFor="owns-no" 
                    className="flex items-center p-4 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-owns-stocks-no"
                  >
                    <RadioGroupItem value="false" id="owns-no" className="mr-3" />
                    <div>
                      <div className="font-medium">No, not yet</div>
                      <div className="text-sm text-muted-foreground">Recommend some for me</div>
                    </div>
                  </Label>
                </RadioGroup>
                {form.formState.errors.ownsStocks && (
                  <p className="text-sm text-destructive">{form.formState.errors.ownsStocks.message}</p>
                )}
              </div>

              {/* Stock of Interest - when user doesn't own stocks */}
              {watchedValues.ownsStocks === false && (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-foreground">
                      <strong>💡 Great choice!</strong> Pick a stock you're curious about and we'll give you a full analysis plus personalized portfolio recommendations.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="interestedStock">
                      Which stock would you like us to analyze? <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={watchedValues.interestedStock || ""}
                      onValueChange={(value) => {
                        setValue("interestedStock", value);
                        setProgress(calculateProgress());
                      }}
                    >
                      <SelectTrigger data-testid="select-interested-stock">
                        <SelectValue placeholder="Select a stock to analyze" />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {POPULAR_STOCKS.map((stock) => (
                          <SelectItem key={stock.symbol} value={stock.symbol}>
                            <div className="flex flex-col">
                              <span className="font-medium">{stock.symbol}</span>
                              <span className="text-xs text-muted-foreground">{stock.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Choose from popular stocks. We'll analyze this stock and build a complete portfolio plan around it.
                    </p>
                    {form.formState.errors.interestedStock && (
                      <p className="text-sm text-destructive">{form.formState.errors.interestedStock.message}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Stock Inputs - when user owns stocks */}
              {watchedValues.ownsStocks === true && (
                <div className="space-y-4">
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-4">
                    <p className="text-sm text-foreground">
                      <strong>💡 Tip:</strong> Enter the stock you want the main report focus on first. We can analyze up to 3 stocks total.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="stock1">
                      Your first stock (main focus) <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={watchedValues.stock1 || ""}
                      onValueChange={(value) => {
                        setValue("stock1", value);
                        setProgress(calculateProgress());
                      }}
                    >
                      <SelectTrigger data-testid="select-stock1">
                        <SelectValue placeholder="Select your first stock" />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {POPULAR_STOCKS.map((stock) => (
                          <SelectItem key={stock.symbol} value={stock.symbol}>
                            <div className="flex flex-col">
                              <span className="font-medium">{stock.symbol}</span>
                              <span className="text-xs text-muted-foreground">{stock.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Choose your primary stock for detailed analysis
                    </p>
                    {form.formState.errors.stock1 && (
                      <p className="text-sm text-destructive">{form.formState.errors.stock1.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stock2">Second stock (optional)</Label>
                    <Select
                      value={watchedValues.stock2 || ""}
                      onValueChange={(value) => setValue("stock2", value)}
                    >
                      <SelectTrigger data-testid="select-stock2">
                        <SelectValue placeholder="Select your second stock" />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {POPULAR_STOCKS.map((stock) => (
                          <SelectItem key={stock.symbol} value={stock.symbol}>
                            <div className="flex flex-col">
                              <span className="font-medium">{stock.symbol}</span>
                              <span className="text-xs text-muted-foreground">{stock.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stock3">Third stock (optional)</Label>
                    <Select
                      value={watchedValues.stock3 || ""}
                      onValueChange={(value) => setValue("stock3", value)}
                    >
                      <SelectTrigger data-testid="select-stock3">
                        <SelectValue placeholder="Select your third stock" />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {POPULAR_STOCKS.map((stock) => (
                          <SelectItem key={stock.symbol} value={stock.symbol}>
                            <div className="flex flex-col">
                              <span className="font-medium">{stock.symbol}</span>
                              <span className="text-xs text-muted-foreground">{stock.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Main Stock Selection */}
                  {showMainStockSelect && (
                    <div className="space-y-2 bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <Label htmlFor="mainStock">
                        Which stock should get the detailed analysis spotlight?
                      </Label>
                      <p className="text-xs text-muted-foreground mb-2">
                        This stock will get the most detailed breakdown in your report
                      </p>
                      <Select
                        value={watchedValues.mainStock || ""}
                        onValueChange={(value) => setValue("mainStock", value)}
                      >
                        <SelectTrigger data-testid="select-main-stock">
                          <SelectValue placeholder="Select your main stock" />
                        </SelectTrigger>
                        <SelectContent>
                          {getStockOptions().map((stock) => (
                            <SelectItem key={stock} value={stock}>
                              {stock}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              )}

              {/* Risk Tolerance */}
              <div className="space-y-3">
                <Label>
                  How do you feel about investment risk? <span className="text-destructive">*</span>
                </Label>
                <p className="text-sm text-muted-foreground">
                  This helps us recommend the right mix of safe vs. growth investments for you.
                </p>
                <RadioGroup
                  value={watchedValues.riskTolerance || ""}
                  onValueChange={(value) => {
                    setValue("riskTolerance", value as "conservative" | "moderate" | "aggressive");
                    setProgress(calculateProgress());
                  }}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  <Label 
                    htmlFor="conservative" 
                    className="flex flex-col p-4 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-risk-conservative"
                  >
                    <RadioGroupItem value="conservative" id="conservative" className="mb-2 self-start" />
                    <div className="font-medium text-sm">Conservative</div>
                    <div className="text-xs text-muted-foreground mb-1">"I prefer safety over big gains"</div>
                    <div className="text-xs text-blue-600">• Lower risk, steady growth</div>
                  </Label>
                  <Label 
                    htmlFor="moderate" 
                    className="flex flex-col p-4 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-risk-moderate"
                  >
                    <RadioGroupItem value="moderate" id="moderate" className="mb-2 self-start" />
                    <div className="font-medium text-sm">Moderate</div>
                    <div className="text-xs text-muted-foreground mb-1">"I want balance"</div>
                    <div className="text-xs text-blue-600">• Mix of safety and growth</div>
                  </Label>
                  <Label 
                    htmlFor="aggressive" 
                    className="flex flex-col p-4 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-risk-aggressive"
                  >
                    <RadioGroupItem value="aggressive" id="aggressive" className="mb-2 self-start" />
                    <div className="font-medium text-sm">Aggressive</div>
                    <div className="text-xs text-muted-foreground mb-1">"I'm comfortable with ups and downs"</div>
                    <div className="text-xs text-blue-600">• Higher risk, higher potential</div>
                  </Label>
                </RadioGroup>
                {form.formState.errors.riskTolerance && (
                  <p className="text-sm text-destructive">{form.formState.errors.riskTolerance.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <div className="space-y-3">
                <Button 
                  type="submit" 
                  className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 transition-all duration-200"
                  disabled={submitMutation.isPending}
                  data-testid="button-submit"
                >
                  {submitMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Analyzing Your Portfolio...
                    </>
                  ) : (
                    <>
                      <ChartLine className="w-5 h-5 mr-2" />
                      Get My Personalized Stock Report
                    </>
                  )}
                </Button>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">
                    🔒 Your information is secure • ⚡ Report ready in under 2 minutes • 📧 Delivered to your inbox
                  </p>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
