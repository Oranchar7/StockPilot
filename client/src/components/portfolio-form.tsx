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
import { ChartLine, Clock } from "lucide-react";
import { z } from "zod";

const formSchema = insertSubmissionSchema.extend({
  email: z.string().email("Please enter a valid email address"),
  capitalAmount: z.string()
    .min(1, "Please enter your investment amount")
    .regex(/^\d+(\.\d{1,2})?$/, "Please enter a valid dollar amount")
    .refine((val) => parseFloat(val) >= 100, "Minimum investment amount is $100"),
  riskTolerance: z.enum(["conservative", "moderate", "aggressive"], {
    required_error: "Please select your risk tolerance"
  })
});

type FormData = z.infer<typeof formSchema>;

export default function PortfolioForm() {
  const [progress, setProgress] = useState(0);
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
    if (watchedValues.riskTolerance) progress += 20;
    if (watchedValues.ownsStocks && watchedValues.stock1) progress += 20;
    if (!watchedValues.ownsStocks) progress += 20;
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
      toast({
        title: "Report Generated Successfully!",
        description: data.emailSent 
          ? "Your personalized report has been emailed to you!" 
          : "Report generated but email delivery failed. Please contact support.",
      });
      form.reset();
      setProgress(0);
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

  return (
    <section className="py-12 lg:py-16" id="form-section">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="shadow-lg border border-border">
          <CardContent className="p-6 lg:p-8">
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-foreground">Portfolio Analysis Form</h3>
                <span className="bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-sm font-medium">
                  <Clock className="w-3 h-3 inline mr-1" />
                  Limited Beta Access
                </span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Email Field */}
              <div className="space-y-2">
                <Label htmlFor="email">
                  Email Address <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  data-testid="input-email"
                  {...form.register("email", {
                    onChange: () => setProgress(calculateProgress())
                  })}
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                )}
              </div>

              {/* Capital Amount */}
              <div className="space-y-2">
                <Label htmlFor="capitalAmount">
                  Investment Amount <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="capitalAmount"
                    type="text"
                    placeholder="10000"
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
                  How much would you like to invest? (Minimum $100)
                </p>
              </div>

              {/* Stock Ownership */}
              <div className="space-y-3">
                <Label>
                  Do you currently own any stocks? <span className="text-destructive">*</span>
                </Label>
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
                      <div className="font-medium">Yes</div>
                      <div className="text-sm text-muted-foreground">I have stocks</div>
                    </div>
                  </Label>
                  <Label 
                    htmlFor="owns-no" 
                    className="flex items-center p-4 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-owns-stocks-no"
                  >
                    <RadioGroupItem value="false" id="owns-no" className="mr-3" />
                    <div>
                      <div className="font-medium">No</div>
                      <div className="text-sm text-muted-foreground">Just researching</div>
                    </div>
                  </Label>
                </RadioGroup>
                {form.formState.errors.ownsStocks && (
                  <p className="text-sm text-destructive">{form.formState.errors.ownsStocks.message}</p>
                )}
              </div>

              {/* Stock Inputs */}
              {watchedValues.ownsStocks && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="stock1">
                      Stock 1 (Primary) <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="stock1"
                      placeholder="e.g., AAPL, TSLA, MSFT"
                      data-testid="input-stock1"
                      {...form.register("stock1", {
                        onChange: () => setProgress(calculateProgress())
                      })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stock2">Stock 2 (Optional)</Label>
                    <Input
                      id="stock2"
                      placeholder="e.g., GOOGL, AMZN, NVDA"
                      data-testid="input-stock2"
                      {...form.register("stock2")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stock3">Stock 3 (Optional)</Label>
                    <Input
                      id="stock3"
                      placeholder="e.g., META, NFLX, AMD"
                      data-testid="input-stock3"
                      {...form.register("stock3")}
                    />
                  </div>

                  {/* Main Stock Selection */}
                  {showMainStockSelect && (
                    <div className="space-y-2">
                      <Label htmlFor="mainStock">
                        Which stock should we focus on for the main analysis?
                      </Label>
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
                  Risk Tolerance <span className="text-destructive">*</span>
                </Label>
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
                    <div className="text-xs text-muted-foreground">Stability focused</div>
                  </Label>
                  <Label 
                    htmlFor="moderate" 
                    className="flex flex-col p-4 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-risk-moderate"
                  >
                    <RadioGroupItem value="moderate" id="moderate" className="mb-2 self-start" />
                    <div className="font-medium text-sm">Moderate</div>
                    <div className="text-xs text-muted-foreground">Balanced approach</div>
                  </Label>
                  <Label 
                    htmlFor="aggressive" 
                    className="flex flex-col p-4 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                    data-testid="radio-risk-aggressive"
                  >
                    <RadioGroupItem value="aggressive" id="aggressive" className="mb-2 self-start" />
                    <div className="font-medium text-sm">Aggressive</div>
                    <div className="text-xs text-muted-foreground">Growth focused</div>
                  </Label>
                </RadioGroup>
                {form.formState.errors.riskTolerance && (
                  <p className="text-sm text-destructive">{form.formState.errors.riskTolerance.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full py-4 text-lg font-semibold"
                disabled={submitMutation.isPending}
                data-testid="button-submit"
              >
                {submitMutation.isPending ? (
                  "Generating Report..."
                ) : (
                  <>
                    <ChartLine className="w-5 h-5 mr-2" />
                    Generate My Personalized Report
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
