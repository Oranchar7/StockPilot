import { useState } from "react";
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
import { ChartLine, Clock, Lightbulb, Check } from "lucide-react";
import { z } from "zod";
import ReportResults from "./report-results";
import LimitedSpotsBanner from "./limited-spots-banner";

const formSchema = insertSubmissionSchema.extend({
  email: z.string().email("Please enter a valid email address"),
  capitalAmount: z.string()
    .min(1, "Please enter your investment amount")
    .regex(/^\d+(\.\d{1,2})?$/, "Please enter a valid dollar amount")
    .refine((val) => parseFloat(val) >= 100, "Minimum investment amount is $100"),
  riskTolerance: z.enum(["conservative", "moderate", "aggressive"], {
    required_error: "Please select your risk tolerance"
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
      riskTolerance: undefined
    }
  });

  const { watch, setValue } = form;
  const watchedValues = watch();

  // Calculate progress
  const calculateProgress = () => {
    let progress = 0;
    if (watchedValues.email) progress += 20;
    if (watchedValues.capitalAmount) progress += 20;
    if (watchedValues.ownsStocks !== undefined) progress += 20;
    if (watchedValues.ownsStocks && watchedValues.stock1) progress += 20;
    if (!watchedValues.ownsStocks && watchedValues.interestedStock) progress += 20;
    if (watchedValues.riskTolerance) progress += 20;
    return Math.min(progress, 100);
  };

  // Update progress when form changes
  useState(() => {
    const newProgress = calculateProgress();
    setProgress(newProgress);
  });

  const submitMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/submit-portfolio", data);
      return response.json();
    },
    onSuccess: (data) => {
      // Store report data for display
      setReportData(data.reportData);
      setReportId(data.reportId);
      setEmailSent(data.emailSent || false);
      setIsSubmitSuccess(true);
      
      // Optional toast for additional feedback
      toast({
        title: "🎉 Report Generated!",
        description: "Your personalized analysis is ready to view.",
        duration: 3000,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate report. Please try again.",
        variant: "destructive",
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
                    <Input
                      id="interestedStock"
                      placeholder="e.g., AAPL, TSLA, GOOGL, MSFT"
                      data-testid="input-interested-stock"
                      {...form.register("interestedStock", {
                        onChange: (e) => {
                          // Normalize ticker symbol: trim and uppercase
                          const value = e.target.value.trim().toUpperCase();
                          e.target.value = value;
                          setProgress(calculateProgress());
                        }
                      })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter the stock ticker symbol. We'll analyze this stock and build a complete portfolio plan around it.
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
                    <Input
                      id="stock1"
                      placeholder="e.g., AAPL, TSLA, MSFT"
                      data-testid="input-stock1"
                      {...form.register("stock1", {
                        onChange: () => setProgress(calculateProgress())
                      })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter the stock ticker symbol (the letters companies trade under)
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stock2">Second stock (optional)</Label>
                    <Input
                      id="stock2"
                      placeholder="e.g., GOOGL, AMZN, NVDA"
                      data-testid="input-stock2"
                      {...form.register("stock2")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stock3">Third stock (optional)</Label>
                    <Input
                      id="stock3"
                      placeholder="e.g., META, NFLX, AMD"
                      data-testid="input-stock3"
                      {...form.register("stock3")}
                    />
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
