import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Calculator, PieChart, Shield, ChartLine } from "lucide-react";

export default function EducationalContent() {
  return (
    <section className="py-12 bg-muted/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="text-2xl lg:text-3xl font-bold text-foreground mb-4">
            What You'll Get in Your Report
          </h3>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Professional-grade analysis explained in simple terms, perfect for beginners and experienced investors alike.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card className="shadow-sm border border-border">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="text-primary h-6 w-6" />
              </div>
              <h4 className="text-lg font-semibold mb-2">Technical Analysis</h4>
              <p className="text-muted-foreground text-sm">
                Chart patterns, support/resistance levels, and momentum indicators explained in plain English.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-border">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Calculator className="text-green-600 h-6 w-6" />
              </div>
              <h4 className="text-lg font-semibold mb-2">Financial Fundamentals</h4>
              <p className="text-muted-foreground text-sm">
                Revenue growth, profit margins, and debt ratios broken down for easy understanding.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-border">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
                <PieChart className="text-amber-600 h-6 w-6" />
              </div>
              <h4 className="text-lg font-semibold mb-2">Portfolio Allocation</h4>
              <p className="text-muted-foreground text-sm">
                Personalized allocation strategy based on your risk tolerance and current holdings.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* VTAX & S&P 500 Explanation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-sm border border-border">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Shield className="text-green-600 h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold mb-2">VTAX Explained</h4>
                  <p className="text-muted-foreground text-sm mb-3">
                    A diversified index fund that provides broad market exposure with low fees, 
                    perfect for reducing risk while maintaining growth potential.
                  </p>
                  <div className="text-sm bg-green-50 text-green-700 p-3 rounded-md">
                    <strong>Historical Average:</strong> ~10% annual returns*
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-border">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <ChartLine className="text-blue-600 h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold mb-2">S&P 500 Explained</h4>
                  <p className="text-muted-foreground text-sm mb-3">
                    Tracks the 500 largest US companies, providing exposure to America's 
                    biggest and most established businesses.
                  </p>
                  <div className="text-sm bg-blue-50 text-blue-700 p-3 rounded-md">
                    <strong>Large-cap exposure</strong> with proven track record
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <p className="text-xs text-muted-foreground text-center mt-6">
          *Past performance is not a guarantee of future results. All investments carry risk.
        </p>
      </div>
    </section>
  );
}
