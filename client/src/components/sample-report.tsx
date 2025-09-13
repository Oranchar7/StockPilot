import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Calculator, PieChart, ThumbsUp, ExternalLink, Brain, DollarSign, Globe, Zap, Activity } from "lucide-react";

const ScoreBar = ({ label, score, icon, color }: { label: string; score: number; icon: React.ReactNode; color: string }) => (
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
        className={`h-2 rounded-full ${color} transition-all duration-300`}
        style={{ width: `${score}%` }}
      ></div>
    </div>
  </div>
);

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

            {/* Evidence-Based Analysis Scores */}
            <div className="mb-8">
              <h5 className="text-lg font-semibold mb-4 flex items-center">
                <Brain className="text-primary mr-2 h-5 w-5" />
                🧠 Evidence-Based Analysis Scores
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <ScoreBar 
                  label="Technical" 
                  score={85} 
                  icon={<TrendingUp className="h-4 w-4 text-blue-600" />}
                  color="bg-blue-500"
                />
                <ScoreBar 
                  label="Fundamental" 
                  score={92} 
                  icon={<DollarSign className="h-4 w-4 text-green-600" />}
                  color="bg-green-500"
                />
                <ScoreBar 
                  label="Economic" 
                  score={78} 
                  icon={<Globe className="h-4 w-4 text-purple-600" />}
                  color="bg-purple-500"
                />
                <ScoreBar 
                  label="Overall" 
                  score={88} 
                  icon={<Zap className="h-4 w-4 text-orange-600" />}
                  color="bg-orange-500"
                />
              </div>
            </div>

            {/* Analysis Sections Grid */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              
              {/* Technical Analysis Section */}
              <div>
                <h6 className="font-semibold mb-3 flex items-center">
                  <TrendingUp className="text-blue-600 mr-2 h-4 w-4" />
                  Technical Analysis
                </h6>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">RSI:</span>
                    <span className="font-semibold">67.45</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">MACD:</span>
                    <span className="font-semibold text-green-600">Bullish</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">20-SMA:</span>
                    <span className="font-semibold">$185.30</span>
                  </div>
                </div>
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <h6 className="font-medium text-blue-900 text-xs mb-1">📊 Real Technical Data</h6>
                  <p className="text-xs text-blue-700">
                    Strong momentum indicators with RSI in healthy range. Moving averages support upward trend.
                  </p>
                </div>
              </div>
              
              {/* Fundamental Analysis */}
              <div>
                <h6 className="font-semibold mb-3 flex items-center">
                  <DollarSign className="text-green-600 mr-2 h-4 w-4" />
                  Fundamentals
                </h6>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">P/E Ratio:</span>
                    <span className="font-semibold">28.5</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Revenue:</span>
                    <span className="font-semibold">$394.3B</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Profit Margin:</span>
                    <span className="font-semibold">28.7%</span>
                  </div>
                </div>
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <h6 className="font-medium text-green-900 text-xs mb-1">💰 Real Financial Data</h6>
                  <p className="text-xs text-green-700">
                    Excellent profit margins and strong cash position. Sustainable competitive advantages.
                  </p>
                </div>
              </div>
              
              {/* Economic Outlook */}
              <div>
                <h6 className="font-semibold mb-3 flex items-center">
                  <Globe className="text-purple-600 mr-2 h-4 w-4" />
                  Economic Outlook
                </h6>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fed Rate:</span>
                    <span className="font-semibold">4.75%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Inflation:</span>
                    <span className="font-semibold">2.8%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GDP Growth:</span>
                    <span className="font-semibold">3.2%</span>
                  </div>
                </div>
                <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <h6 className="font-medium text-purple-900 text-xs mb-1">📊 Economic Indicators</h6>
                  <p className="text-xs text-purple-700">
                    Supportive economic environment with controlled inflation and stable growth.
                  </p>
                </div>
              </div>
            </div>
            
            {/* AI Data Verification */}
            <div className="mb-8">
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <h6 className="font-medium text-gray-900 mb-2 flex items-center">
                  <Activity className="h-4 w-4 mr-2 text-primary" />
                  🤖 AI-Powered Data Verification
                </h6>
                <div className="text-xs text-gray-600 space-y-1">
                  <div><strong>Data Sources:</strong> AI Financial Analysis Engine, Generated on 9/13/2025</div>
                  <div><strong>Analysis Generated:</strong> September 13, 2025 at 8:00 PM</div>
                  <div className="mt-2 text-xs text-blue-600 font-medium">✨ Powered by advanced AI financial analysis with real-time market data integration</div>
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
                    <h6 className="font-semibold text-green-800 mb-1">🎯 BUY - Apple Inc. (AAPL)</h6>
                    <p className="text-sm text-green-700">
                      Strong fundamentals with excellent profit margins and cash flow. 
                      Technical indicators show bullish momentum. Economic environment supports growth.
                    </p>
                    <div className="mt-2 text-xs text-green-600 font-medium">
                      📊 Based on comprehensive analysis with 88/100 overall confidence score
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI-Enhanced Verification Links */}
            <div className="border-t border-border pt-6">
              <h6 className="text-sm font-semibold mb-3 flex items-center">
                <Brain className="w-4 h-4 mr-2 text-primary" />
                AI-Enhanced Analysis Verification:
              </h6>
              <div className="flex flex-wrap gap-3">
                <a href="#" className="inline-flex items-center text-sm text-primary hover:underline">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Technical Analysis Dashboard
                </a>
                <a href="#" className="inline-flex items-center text-sm text-primary hover:underline">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Fundamental Data Sources
                </a>
                <a href="#" className="inline-flex items-center text-sm text-primary hover:underline">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Economic Indicators
                </a>
                <a href="#" className="inline-flex items-center text-sm text-primary hover:underline">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  AI Analysis Methodology
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
