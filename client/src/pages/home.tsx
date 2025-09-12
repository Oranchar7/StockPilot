import { Card, CardContent } from "@/components/ui/card";
import { ChartLine, Users, Check, Clock, TrendingUp, Calculator, PieChart, Shield, ExternalLink } from "lucide-react";
import PortfolioForm from "@/components/portfolio-form";
import EducationalContent from "@/components/educational-content";
import SampleReport from "@/components/sample-report";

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
              <span className="text-sm bg-accent text-accent-foreground px-3 py-1 rounded-full font-medium">
                <Users className="w-3 h-3 inline mr-1" />
                Beta spots limited - First 100 only
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-blue-600 text-primary-foreground py-12 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-5xl font-bold mb-6 leading-tight">
            Get Your Personalized<br />
            <span className="text-blue-200">Stock Portfolio Report</span>
          </h2>
          <p className="text-lg lg:text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Professional-grade analysis with beginner-friendly explanations. 
            Enter your portfolio details and receive a comprehensive report in minutes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <Check className="h-4 w-4 text-green-300" />
              <span>Technical Analysis</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="h-4 w-4 text-green-300" />
              <span>Portfolio Allocation</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="h-4 w-4 text-green-300" />
              <span>Personalized Recommendations</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Form */}
      <PortfolioForm />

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
            <p className="text-xs text-primary-foreground/50">
              © 2024 Smart Portfolio. All rights reserved. | 
              This is not financial advice. Please consult with a licensed financial advisor.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
