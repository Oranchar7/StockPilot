import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Calculator, PieChart, ThumbsUp, ExternalLink } from "lucide-react";

export default function SampleReport() {
  return (
    <section className="py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="text-2xl lg:text-3xl font-bold text-foreground mb-4">
            Sample Report Preview
          </h3>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Here's an example of what your personalized report will look like
          </p>
        </div>

        <Card className="shadow-lg border border-border">
          <CardContent className="p-6 lg:p-8">
            {/* Report Header */}
            <div className="border-b border-border pb-6 mb-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h4 className="text-xl font-bold text-foreground">Personalized Stock Report</h4>
                  <p className="text-muted-foreground">Main Focus: <span className="font-semibold">AAPL</span></p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="grade-a text-white px-3 py-1 rounded-full text-sm font-bold">
                    Grade: A
                  </div>
                  <span className="text-sm text-muted-foreground">Generated: Dec 18, 2024</span>
                </div>
              </div>
            </div>

            {/* Technical Analysis Section */}
            <div className="mb-8">
              <h5 className="text-lg font-semibold mb-4 flex items-center">
                <TrendingUp className="text-primary mr-2 h-5 w-5" />
                Technical Analysis
              </h5>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Support Level:</span>
                    <span className="font-semibold">$150.25</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Resistance Level:</span>
                    <span className="font-semibold">$195.50</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Trend:</span>
                    <span className="text-green-600 font-semibold">Bullish</span>
                  </div>
                </div>
                <div className="bg-muted/50 p-4 rounded-md">
                  <p className="text-sm text-muted-foreground">
                    The stock is trading above its 50-day moving average, showing strong momentum. 
                    Recent breakout above resistance suggests continued upward movement.
                  </p>
                </div>
              </div>
            </div>

            {/* Financials Section */}
            <div className="mb-8">
              <h5 className="text-lg font-semibold mb-4 flex items-center">
                <Calculator className="text-green-600 mr-2 h-5 w-5" />
                Financial Fundamentals
              </h5>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="text-center p-3 bg-muted/30 rounded-md">
                  <div className="text-lg font-bold text-foreground">23.4%</div>
                  <div className="text-xs text-muted-foreground">Revenue Growth</div>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-md">
                  <div className="text-lg font-bold text-foreground">28.7%</div>
                  <div className="text-xs text-muted-foreground">Profit Margin</div>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-md">
                  <div className="text-lg font-bold text-foreground">$104B</div>
                  <div className="text-xs text-muted-foreground">Free Cash Flow</div>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-md">
                  <div className="text-lg font-bold text-foreground">15.2</div>
                  <div className="text-xs text-muted-foreground">P/E Ratio</div>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-md">
                  <div className="text-lg font-bold text-foreground">0.12</div>
                  <div className="text-xs text-muted-foreground">Debt Ratio</div>
                </div>
              </div>
            </div>

            {/* Portfolio Allocation */}
            <div className="mb-8">
              <h5 className="text-lg font-semibold mb-4 flex items-center">
                <PieChart className="text-amber-600 mr-2 h-5 w-5" />
                Recommended Portfolio Allocation
              </h5>
              <div className="overflow-x-auto">
                <table className="w-full border border-border rounded-md">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Asset Type</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Allocation</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium">VTAX</td>
                      <td className="px-4 py-3 text-sm">55%</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">Safe, diversified foundation</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium">S&P 500</td>
                      <td className="px-4 py-3 text-sm">15%</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">Large-cap exposure</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium">Blue Chip (AAPL)</td>
                      <td className="px-4 py-3 text-sm">10%</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">Quality growth stock</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium">Growth Stocks</td>
                      <td className="px-4 py-3 text-sm">10%</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">Higher growth potential</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium">Dividend Stocks</td>
                      <td className="px-4 py-3 text-sm">10%</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">Income generation</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Stock Recommendation */}
            <div className="mb-8">
              <h5 className="text-lg font-semibold mb-4 flex items-center">
                <ThumbsUp className="text-green-600 mr-2 h-5 w-5" />
                Personalized Recommendation
              </h5>
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <ThumbsUp className="text-green-600 h-4 w-4" />
                  </div>
                  <div>
                    <h6 className="font-semibold text-green-800 mb-1">BUY - Apple Inc. (AAPL)</h6>
                    <p className="text-sm text-green-700">
                      Strong fundamentals with excellent profit margins and cash flow. 
                      Technical indicators show bullish momentum. Recommended allocation: 10% of portfolio.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Links */}
            <div className="border-t border-border pt-6">
              <h6 className="text-sm font-semibold mb-3">Verify Our Analysis:</h6>
              <div className="flex flex-wrap gap-3">
                <a href="#" className="inline-flex items-center text-sm text-primary hover:underline">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  TradingView Chart
                </a>
                <a href="#" className="inline-flex items-center text-sm text-primary hover:underline">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Morningstar Data
                </a>
                <a href="#" className="inline-flex items-center text-sm text-primary hover:underline">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Yahoo Finance
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
