import { Card, CardContent } from "@/components/ui/card";
import { ChartLine, Users, Check, Clock, TrendingUp, Calculator, PieChart, Shield, ExternalLink } from "lucide-react";
import PortfolioForm from "@/components/portfolio-form";
import EducationalContent from "@/components/educational-content";
import SampleReport from "@/components/sample-report";
import LimitedSpotsBanner from "@/components/limited-spots-banner";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <ChartLine className="text-primary-foreground h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Smart Portfolio</h1>
                <p className="text-sm text-muted-foreground">Personalized Stock Analysis</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center space-x-2">
              <LimitedSpotsBanner 
                variant="destructive" 
                align="left"
                className="mb-0"
                data-testid="badge-header-limited"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-blue-600 text-primary-foreground py-12 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Problem Recognition Hook */}
          <div className="mb-6">
            <p className="text-lg lg:text-xl text-blue-100 mb-2 font-medium">
              You already know you need better investment guidance...
            </p>
            <p className="text-base lg:text-lg text-blue-200 mb-4">
              But here's what makes this different from everything else you've seen:
            </p>
          </div>

          <h2 className="text-3xl lg:text-5xl font-bold mb-6 leading-tight">
            Finally... <span className="text-yellow-300">Professional Analysis</span><br />
            That <span className="text-blue-200">Actually Makes Sense</span>
          </h2>
          
          {/* Unique Differentiators */}
          <div className="bg-blue-900/40 border border-blue-400/30 rounded-lg p-6 mb-8 max-w-3xl mx-auto">
            <p className="text-lg lg:text-xl text-blue-100 mb-4">
              <strong>Here's what sets us apart:</strong>
            </p>
            <div className="space-y-3 text-left text-base lg:text-lg text-blue-200">
              <div className="flex items-start space-x-3">
                <Check className="h-5 w-5 text-green-300 mt-0.5 flex-shrink-0" />
                <span>No confusing charts or 50-page reports. Just simple A-F grades and clear next steps.</span>
              </div>
              <div className="flex items-start space-x-3">
                <Check className="h-5 w-5 text-green-300 mt-0.5 flex-shrink-0" />
                <span>Tells you <em>exactly</em> how much money to put where - down to the dollar amount.</span>
              </div>
              <div className="flex items-start space-x-3">
                <Check className="h-5 w-5 text-green-300 mt-0.5 flex-shrink-0" />
                <span>Analyzes YOUR specific situation, age, and risk tolerance - not generic advice.</span>
              </div>
            </div>
          </div>

          {/* Proof Element */}
          <div className="bg-green-900/30 border border-green-400/40 rounded-lg p-4 mb-8 max-w-3xl mx-auto">
            <p className="text-lg lg:text-xl text-green-100 mb-2">
              <strong>The bottom line:</strong>
            </p>
            <p className="text-base lg:text-lg text-green-200">
              This gives you the <em>same quality analysis</em> that financial advisors charge $2,000+ for... 
              but written so clearly that your teenager could understand it.
            </p>
          </div>
          
          {/* Specific Benefits with Social Proof */}
          <div className="mb-8">
            <p className="text-blue-100 text-lg mb-4">Here's what you get in 2 minutes:</p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-8 text-sm">
              <div className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-green-300" />
                <span className="text-blue-100">Letter grades for each stock (A-F)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-green-300" />
                <span className="text-blue-100">Exact dollar allocation plan</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-green-300" />
                <span className="text-blue-100">Age-based recommendations</span>
              </div>
            </div>
          </div>

          {/* Credibility */}
          <div className="bg-yellow-400/15 border border-yellow-300/40 rounded-lg p-4 mb-6 max-w-2xl mx-auto">
            <p className="text-yellow-100 text-sm font-medium mb-1">
              <strong>Already trusted by 500+ investors</strong>
            </p>
            <p className="text-yellow-200 text-sm">
              Join people who stopped guessing and started investing with confidence
            </p>
          </div>
          
          {/* Primary CTA */}
          <div className="flex justify-center mb-6">
            <button 
              onClick={() => document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-yellow-400 text-black px-8 py-4 rounded-lg text-lg font-bold hover:bg-yellow-300 transition-colors shadow-lg transform hover:scale-105"
              data-testid="button-get-report"
            >
              Get My Personal Investment Analysis
            </button>
          </div>
          
          <div className="flex justify-center">
            <p className="text-blue-100 text-sm">
              ⚡ 2-minute setup • 📧 Instant delivery • 💯 Personalized to your portfolio
            </p>
          </div>
        </div>
      </section>

      {/* Main Form */}
      <PortfolioForm />

      {/* How the Report Works */}
      <section className="py-16 bg-muted/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-foreground mb-4">
              Here's Exactly How Your Report Works
            </h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              No confusing jargon. No overwhelming charts. Just simple explanations that help you make smart investment decisions.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Stock Grading */}
            <Card className="p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mr-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <h4 className="text-xl font-semibold">Stock Grading (A-F)</h4>
              </div>
              <p className="text-muted-foreground mb-4">
                Each stock gets a simple letter grade based on three key factors:
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start">
                  <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span><strong>Technical Analysis:</strong> Is the stock trending up or down?</span>
                </li>
                <li className="flex items-start">
                  <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span><strong>Company Fundamentals:</strong> How healthy is the business financially?</span>
                </li>
                <li className="flex items-start">
                  <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span><strong>Market Trends:</strong> What direction is the industry heading?</span>
                </li>
              </ul>
            </Card>

            {/* Portfolio Allocation */}
            <Card className="p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mr-4">
                  <PieChart className="h-6 w-6 text-primary" />
                </div>
                <h4 className="text-xl font-semibold">Smart Allocation</h4>
              </div>
              <p className="text-muted-foreground mb-4">
                We automatically split your money using a proven strategy:
              </p>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center p-2 bg-muted/50 rounded">
                  <span><strong>50% VTIAX</strong> (Global Index Fund)</span>
                  <span className="text-xs text-muted-foreground">Safe foundation</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted/50 rounded">
                  <span><strong>20% S&P 500</strong> (US Market)</span>
                  <span className="text-xs text-muted-foreground">Steady growth</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted/50 rounded">
                  <span><strong>30% Your Stocks</strong> (Max 10% each)</span>
                  <span className="text-xs text-muted-foreground">Personalized picks</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Risk Tolerance Adjustments */}
          <Card className="p-6 mb-8">
            <h4 className="text-xl font-semibold mb-4 flex items-center">
              <Shield className="h-5 w-5 mr-2 text-primary" />
              Your Risk Level Changes Everything
            </h4>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="text-center p-4 border border-input rounded-lg">
                <div className="font-medium text-primary mb-2">Conservative</div>
                <div className="text-xs text-muted-foreground mb-2">"Play it safe"</div>
                <div className="text-sm">Sticks to the base allocation above</div>
              </div>
              <div className="text-center p-4 border border-input rounded-lg">
                <div className="font-medium text-primary mb-2">Moderate</div>
                <div className="text-xs text-muted-foreground mb-2">"Balanced approach"</div>
                <div className="text-sm">+10% Dividend stocks (taken from S&P 500)</div>
              </div>
              <div className="text-center p-4 border border-input rounded-lg">
                <div className="font-medium text-primary mb-2">Aggressive</div>
                <div className="text-xs text-muted-foreground mb-2">"Go for growth"</div>
                <div className="text-sm">Removes S&P 500, adds more growth & dividend stocks</div>
              </div>
            </div>
          </Card>

          {/* Simple Action Guide */}
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-6 text-center">
            <h4 className="font-semibold text-foreground mb-2">
              What You'll Get: Plain English Action Steps
            </h4>
            <p className="text-muted-foreground text-sm mb-4">
              If we recommend a stock you already own → <strong>"Hold tight, you're good!"</strong><br />
              If we recommend a new stock → <strong>"Buy X% of your portfolio in [Stock Name] because..."</strong><br />
              Your leftover money automatically goes to VTIAX for stability.
            </p>
            <button 
              onClick={() => document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
              data-testid="button-get-allocation"
            >
              See My Personalized Allocation
            </button>
          </div>
        </div>
      </section>

      {/* Examples Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-foreground mb-4">
              See Real Examples
            </h3>
            <p className="text-lg text-muted-foreground">
              Here's what your personalized report looks like for different scenarios:
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Example 1 - Has Stocks */}
            <Card className="p-6">
              <div className="bg-primary/10 rounded-lg p-4 mb-4">
                <h4 className="font-semibold mb-2">Example: Sarah (Has 3 Stocks)</h4>
                <div className="text-sm space-y-1">
                  <div><strong>Investment:</strong> $25,000</div>
                  <div><strong>Stocks:</strong> AAPL, TSLA, MSFT</div>
                  <div><strong>Main Focus:</strong> AAPL</div>
                  <div><strong>Risk:</strong> Moderate</div>
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="bg-green-50 border border-green-200 rounded p-3">
                  <strong>AAPL Grade: A-</strong><br />
                  "Strong company with solid fundamentals. Current price is fair. Hold your position."
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>VTIAX (Global Index)</span>
                    <span className="font-medium">$12,500 (50%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>S&P 500 Index</span>
                    <span className="font-medium">$2,500 (10%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dividend Stock Pick</span>
                    <span className="font-medium">$2,500 (10%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Your AAPL/TSLA/MSFT</span>
                    <span className="font-medium">$7,500 (30%)</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Example 2 - No Stocks */}
            <Card className="p-6">
              <div className="bg-primary/10 rounded-lg p-4 mb-4">
                <h4 className="font-semibold mb-2">Example: Mike (No Stocks Yet)</h4>
                <div className="text-sm space-y-1">
                  <div><strong>Investment:</strong> $10,000</div>
                  <div><strong>Stocks:</strong> None (just researching)</div>
                  <div><strong>Risk:</strong> Conservative</div>
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="bg-blue-50 border border-blue-200 rounded p-3">
                  <strong>Our Recommendations:</strong><br />
                  "Start with these three proven picks based on current market conditions."
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>VTIAX (Global Index)</span>
                    <span className="font-medium">$5,000 (50%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>S&P 500 Index</span>
                    <span className="font-medium">$2,000 (20%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Blue Chip Pick: JNJ</span>
                    <span className="font-medium">$1,000 (10%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Growth Pick: GOOGL</span>
                    <span className="font-medium">$1,000 (10%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dividend Pick: KO</span>
                    <span className="font-medium">$1,000 (10%)</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Educational Content */}
      <EducationalContent />

      {/* Sample Report Preview */}
      <SampleReport />

      {/* Trust Indicators */}
      <section className="py-12 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-xl font-semibold text-foreground mb-8">
            Trusted by Smart Investors
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="flex flex-col items-center">
              <div className="text-2xl font-bold text-primary">500+</div>
              <div className="text-sm text-muted-foreground">Reports Generated</div>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-2xl font-bold text-primary">98%</div>
              <div className="text-sm text-muted-foreground">Accuracy Rate</div>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-2xl font-bold text-primary">5min</div>
              <div className="text-sm text-muted-foreground">Average Delivery</div>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-2xl font-bold text-primary">4.9★</div>
              <div className="text-sm text-muted-foreground">User Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-primary-foreground py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <ChartLine className="text-primary-foreground h-4 w-4" />
              </div>
              <span className="text-lg font-semibold">Smart Portfolio</span>
            </div>
            <p className="text-sm text-primary-foreground/70 mb-4">
              Professional stock analysis made simple for everyone
            </p>
            <div className="text-xs text-primary-foreground/50 space-y-2">
              <p>
                <strong>Important Disclaimer:</strong> Past performance does not guarantee future results. This is educational content, not financial advice. Please consult with a licensed financial advisor before making investment decisions.
              </p>
              <p>
                <strong>VTIAX Foundation:</strong> We benchmark recommendations against broad international index funds like VTIAX to avoid concentration risk and provide portfolio stability through global diversification.
              </p>
              <p>
                © 2024 Smart Portfolio. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
