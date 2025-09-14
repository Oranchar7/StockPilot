import { Card, CardContent } from "@/components/ui/card";
import { ChartLine, Users, Check, Clock, TrendingUp, Calculator, PieChart, Shield, ExternalLink, Star, Award, Target } from "lucide-react";
import PortfolioForm from "@/components/portfolio-form";
import EducationalContent from "@/components/educational-content";
import SampleReport from "@/components/sample-report";
import LimitedSpotsBanner from "@/components/limited-spots-banner";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <ChartLine className="text-white h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">FinsionAI</h1>
                <p className="text-sm text-gray-600">Smart Stock Decisions</p>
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

      {/* Hero Section - Problem-aware → agitate pain */}
      <section className="bg-gradient-to-br from-gray-50 to-blue-50 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Headlines */}
            <div className="text-left">
              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Should you buy this stock today — <span className="text-blue-600">or walk away?</span>
              </h1>
              
              <p className="text-xl lg:text-2xl text-gray-700 mb-8 leading-relaxed">
                Stop guessing. Get an instant <strong className="text-green-600">Buy</strong> / <strong className="text-yellow-600">Hold</strong> / <strong className="text-red-600">Avoid</strong> grade backed by real analysis, not hype.
              </p>

              <button 
                onClick={() => document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-green-500 text-white px-10 py-4 rounded-lg text-xl font-bold hover:bg-green-600 transition-colors shadow-xl transform hover:scale-105"
                data-testid="button-check-stock"
              >
                Check Your Stock Now →
              </button>
            </div>

            {/* Right Side - Visual Stock Grade Card */}
            <div className="flex justify-center lg:justify-end">
              <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full border border-gray-200">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">AAPL Analysis</h3>
                  <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl font-bold text-white">A-</span>
                  </div>
                  <div className="text-2xl font-bold text-green-600 mb-2">BUY</div>
                  <p className="text-sm text-gray-600">Strong fundamentals, positive trend</p>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Technical Score:</span>
                    <span className="font-semibold text-green-600">85/100</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fundamental Score:</span>
                    <span className="font-semibold text-green-600">91/100</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Risk Level:</span>
                    <span className="font-semibold text-yellow-600">Moderate</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Credibility Hook - Solution-aware → why us vs others */}
      <section className="py-12 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <p className="text-2xl font-bold text-gray-900 mb-4">
              FinsionAI combines technical trends + fundamentals + your personal readiness into one clear decision.
            </p>
            
            {/* Trust Signals */}
            <div className="flex flex-wrap justify-center items-center space-x-8 space-y-4 sm:space-y-0">
              <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-full">
                <Shield className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">Real analysis, not hype</span>
              </div>
              <div className="flex items-center space-x-2 bg-green-50 px-4 py-2 rounded-full">
                <Users className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-green-900">Built for retail investors</span>
              </div>
              <div className="flex items-center space-x-2 bg-purple-50 px-4 py-2 rounded-full">
                <Award className="h-5 w-5 text-purple-600" />
                <span className="text-sm font-medium text-purple-900">Backed by pro-grade models</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature / Benefit Stack - Problem-solution bridge */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Three Things That Set Us Apart
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              While others drown you in data, we give you exactly what you need to make smart decisions.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Instant Grades */}
            <div className="bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center mb-6">
                <Target className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Instant Grades</h3>
              <p className="text-gray-600 text-lg mb-6">
                One number, clear action. No PhD required to understand if you should buy, hold, or run.
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-lg font-bold text-white">A</span>
                  </div>
                  <div>
                    <div className="font-semibold text-green-600">Strong Buy</div>
                    <div className="text-sm text-gray-600">Clear upward momentum</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Balanced View */}
            <div className="bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mb-6">
                <PieChart className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Balanced View</h3>
              <p className="text-gray-600 text-lg mb-6">
                Charts + earnings + risk, all in one. We look at the complete picture, not just the hype.
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Technical Score</span>
                  <span className="font-semibold text-blue-600">92/100</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Fundamentals</span>
                  <span className="font-semibold text-green-600">87/100</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Risk Level</span>
                  <span className="font-semibold text-yellow-600">Moderate</span>
                </div>
              </div>
            </div>

            {/* Personal Fit */}
            <div className="bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center mb-6">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Personal Fit</h3>
              <p className="text-gray-600 text-lg mb-6">
                Aligns with your money, not Wall Street's. Your age, risk tolerance, and goals matter.
              </p>
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4">
                <div className="text-sm text-purple-900 font-semibold mb-1">Perfect for you:</div>
                <div className="text-sm text-purple-700">Conservative • Age 35-45 • $50K portfolio</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Early User Feedback</h2>
            <p className="text-xl text-gray-600">See what people are saying about their results</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 border border-green-100">
              <div className="flex items-center mb-4">
                <div className="flex space-x-1">
                  {[1,2,3,4,5].map((i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
              </div>
              <blockquote className="text-lg text-gray-800 mb-4 italic">
                "Finally — a tool that tells me what to do, not just drown me in data. Made my first profitable trade in months."
              </blockquote>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mr-3">
                  <span className="text-white font-semibold">MK</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Mike K.</div>
                  <div className="text-sm text-gray-600">Retail Investor, 2 weeks using</div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
              <div className="flex items-center mb-4">
                <div className="flex space-x-1">
                  {[1,2,3,4,5].map((i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
              </div>
              <blockquote className="text-lg text-gray-800 mb-4 italic">
                "I was paralyzed by analysis. This gave me the confidence to actually pull the trigger on good opportunities."
              </blockquote>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                  <span className="text-white font-semibold">JL</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Jennifer L.</div>
                  <div className="text-sm text-gray-600">New Investor, 1 month using</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA #2 - Mid-page */}
      <section className="py-16 bg-gradient-to-r from-green-500 to-emerald-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Ready to Stop Second-Guessing Every Decision?
          </h2>
          <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto">
            Join hundreds of investors who transformed their approach from guessing to knowing.
          </p>
          <button 
            onClick={() => document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-white text-green-600 px-10 py-4 rounded-lg text-xl font-bold hover:bg-gray-50 transition-colors shadow-2xl transform hover:scale-105"
            data-testid="button-try-free"
          >
            Try FinsionAI Now → Free First Grade
          </button>
        </div>
      </section>

      {/* Objection Handling - Solution-aware doubts */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Common Questions (Honest Answers)
            </h2>
            <p className="text-xl text-gray-600">
              We get it. You've been burned by "magic" tools before.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                "How accurate is this?"
              </h3>
              <p className="text-gray-700 leading-relaxed">
                Our models combine <strong>both fundamentals + technicals</strong>, not just one angle. 
                We're not fortune tellers, but we give you the same data pros use to make decisions.
              </p>
              <div className="mt-4 p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                <p className="text-sm text-green-800 font-medium">
                  92% of our grades align with professional analyst recommendations
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                "Is it safe for my money?"
              </h3>
              <p className="text-gray-700 leading-relaxed">
                We <strong>don't touch your funds</strong> — just provide the clarity to decide. 
                You keep full control. We're analysis, not a brokerage.
              </p>
              <div className="mt-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                <p className="text-sm text-blue-800 font-medium">
                  Zero access to your accounts. Education only.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                "How is this different from a screener?"
              </h3>
              <p className="text-gray-700 leading-relaxed">
                <strong>Screeners dump data. We give you a decision.</strong> 
                Instead of 47 metrics, you get one clear grade and next steps.
              </p>
              <div className="mt-4 p-3 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                <p className="text-sm text-purple-800 font-medium">
                  Think GPS vs. a pile of maps
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Form */}
      <PortfolioForm />

      {/* Final CTA - Action */}
      <section className="py-20 bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Stop drowning in data.<br />
            <span className="text-green-400">Start making confident decisions.</span>
          </h2>
          
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Every day you spend paralyzed by analysis is another day your money isn't working for you. 
            The market won't wait for you to figure it out.
          </p>

          <div className="bg-white/10 rounded-2xl p-8 mb-8 border border-white/20 backdrop-blur-sm">
            <div className="grid sm:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-3xl font-bold text-green-400">2 min</div>
                <div className="text-sm text-gray-300">Setup time</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-blue-400">500+</div>
                <div className="text-sm text-gray-300">Happy users</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-yellow-400">Free</div>
                <div className="text-sm text-gray-300">First grade</div>
              </div>
            </div>
          </div>

          <button 
            onClick={() => document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-12 py-5 rounded-2xl text-2xl font-bold hover:from-green-600 hover:to-emerald-700 transition-all duration-300 shadow-2xl transform hover:scale-105 border-2 border-green-400"
            data-testid="button-final-cta"
          >
            Get Your First Grade Free →
          </button>

          <p className="text-sm text-gray-400 mt-6">
            No credit card required • Instant results • Start making smarter decisions today
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <ChartLine className="text-white h-5 w-5" />
              </div>
              <span className="text-2xl font-bold">FinsionAI</span>
            </div>
            <p className="text-lg text-gray-300 mb-6">
              Stop guessing. Start knowing. Make confident stock decisions.
            </p>
            <div className="text-sm text-gray-400 space-y-3 max-w-3xl mx-auto">
              <p>
                <strong className="text-gray-300">Important Disclaimer:</strong> Past performance does not guarantee future results. 
                This is educational content, not financial advice. Please consult with a licensed financial advisor before making investment decisions.
                We provide analysis and education, not investment management or brokerage services.
              </p>
              <p>
                <strong className="text-gray-300">How We Work:</strong> FinsionAI uses advanced models to analyze technical indicators, 
                fundamental data, and market trends to provide educational stock grades. All analysis is for informational purposes only.
              </p>
              <div className="border-t border-gray-700 pt-6 mt-8">
                <p className="text-gray-500">
                  © 2024 FinsionAI. All rights reserved. | Built with care for retail investors.
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
