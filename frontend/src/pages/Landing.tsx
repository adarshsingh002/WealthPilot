import { useState } from "react";
import { Link } from "react-router-dom";
import FeatureCard from "../components/FeatureCard";
import { useAuth } from "../context/AuthContext";
import { formatINR } from "../lib/format";

const FEATURES = [
  {
    icon: "📊",
    title: "Multi-Asset Dashboard",
    description: "Track equities, crypto, gold (in kg), property, vehicles & cash — all in Indian Rupees.",
    accent: "#10b981",
  },
  {
    icon: "🤖",
    title: "AI Buy / Hold / Sell",
    description: "Macro-aware ML signals tuned for Indian inflation and market volatility.",
    accent: "#14b8a6",
  },
  {
    icon: "🏠",
    title: "City-Level Real Estate",
    description: "Localized growth for Bangalore, Mumbai, Delhi and more based on your PIN code.",
    accent: "#f59e0b",
  },
  {
    icon: "🚗",
    title: "Vehicle Depreciation",
    description: "Exponential decay model in ₹ — know when to sell and reinvest in appreciating assets.",
    accent: "#fb923c",
  },
  {
    icon: "🥇",
    title: "Gold & Silver (kg)",
    description: "Hedge analysis for physical metals weighed in kilograms, not ounces.",
    accent: "#fbbf24",
  },
  {
    icon: "⚖️",
    title: "₹ Allocation Optimizer",
    description: "Rebalance depreciating liabilities into property, metals, or equities.",
    accent: "#34d399",
  },
];

export default function Landing() {
  const { user } = useAuth();
  const [isOptimized, setIsOptimized] = useState(false);

  // Simulated assets for landing page interactive mockup
  const initialAssets = [
    { name: "Reliance Industries", class: "Equity", value: 1300000, action: "HOLD", color: "text-amber-400" },
    { name: "Apartment Unit (Bangalore)", class: "Real Estate", value: 11500000, action: "BUY", color: "text-emerald-400" },
    { name: "Physical Gold (0.85 kg)", class: "Metal", value: 500000, action: "HOLD", color: "text-amber-400" },
    { name: "Primary SUV (Depreciating)", class: "Automobile", value: 850000, action: "SELL", color: "text-rose-400" },
    { name: "Cash Reserve", class: "Cash", value: 1500000, action: "HOLD", color: "text-amber-400" },
  ];

  const optimizedAssets = [
    { name: "Reliance Industries", class: "Equity", value: 1300000, action: "HOLD", color: "text-amber-400" },
    { name: "Apartment Unit (Bangalore)", class: "Real Estate", value: 12150000, action: "BUY", color: "text-emerald-400" },
    { name: "Physical Gold (0.95 kg)", class: "Metal", value: 700000, action: "BUY", color: "text-emerald-400" },
    { name: "Primary SUV (Reallocated)", class: "Automobile", value: 0, action: "LIQUIDATED", color: "text-slate-500 line-through" },
    { name: "Cash Reserve", class: "Cash", value: 1500000, action: "HOLD", color: "text-amber-400" },
  ];

  const currentAssets = isOptimized ? optimizedAssets : initialAssets;

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Premium background gradient effects */}
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-20" />
      <div className="pointer-events-none absolute -right-40 top-20 h-[500px] w-[500px] animate-float rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl animate-float" style={{ animationDelay: "3s" }} />

      <header className="relative mx-auto flex max-w-7xl items-center justify-between px-4 py-6 md:px-8">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 font-bold text-white shadow-glow">
            ₹
          </span>
          <span className="font-display text-2xl font-bold text-white tracking-tight">WealthPilot</span>
        </div>
        <div className="flex gap-3">
          {user ? (
            <Link to="/dashboard" className="btn-primary">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-8 text-center md:px-8 md:pt-16">
        <p className="badge-inr mx-auto mb-6 w-fit animate-fade-up opacity-0" style={{ animationFillMode: "forwards" }}>
          ₹ INR · kg metrics · Made for India
        </p>
        <h1
          className="font-display text-5xl font-extrabold leading-[1.1] tracking-tight opacity-0 animate-fade-up md:text-7xl glass-text"
          style={{ animationDelay: "80ms", animationFillMode: "forwards" }}
        >
          Your net worth,
          <br />
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent">
            optimized in Rupees.
          </span>
        </h1>
        <p
          className="mx-auto mt-6 max-w-2xl text-lg text-slate-400 opacity-0 animate-fade-up leading-relaxed"
          style={{ animationDelay: "160ms", animationFillMode: "forwards" }}
        >
          Log every asset in ₹ and kilograms. Our AI engine forecasts depreciation, property growth, and hedging —
          then tells you what to buy, hold, or sell.
        </p>
        <div
          className="mt-10 flex flex-wrap justify-center gap-4 opacity-0 animate-fade-up"
          style={{ animationDelay: "240ms", animationFillMode: "forwards" }}
        >
          <Link to={user ? "/portfolio" : "/register"} className="btn-primary text-base px-8 py-3.5 shadow-glow">
            {user ? "Edit Portfolio" : "Start Free — ₹0"}
          </Link>
          <a href="#features" className="btn-secondary text-base px-8 py-3.5">
            See Features
          </a>
        </div>
      </section>

      {/* Interactive Mockup Portfolio Simulator */}
      <section className="relative mx-auto max-w-4xl px-4 pb-20 md:px-8">
        <div className="glass-card p-6 md:p-8 border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 h-40 w-40 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 h-40 w-40 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Interactive Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 pb-6 border-b border-white/5">
            <div className="text-left">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                isOptimized
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse"
              }`}>
                {isOptimized ? "✓ Portfolio Optimized" : "⚡ Action Required"}
              </span>
              <h3 className="mt-1.5 text-xl font-bold text-white font-display">Interactive Simulator</h3>
            </div>
            <button
              onClick={() => setIsOptimized(!isOptimized)}
              className="btn-primary px-6 py-2.5 text-sm font-semibold shadow-glow border border-emerald-400/30"
            >
              {isOptimized ? "Reset Simulator" : "Run AI Optimization"}
            </button>
          </div>

          {/* Stat widgets */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 mb-6">
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Total Holdings</span>
              <p className="text-lg font-bold text-white mt-1">{formatINR(15650000, { compact: true })}</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Projected (12M)</span>
              <p className="text-lg font-bold text-emerald-400 mt-1 transition-all duration-500">
                {isOptimized ? formatINR(16970000, { compact: true }) : formatINR(16444530, { compact: true })}
              </p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Expected Return</span>
              <p className="text-lg font-bold text-emerald-300 mt-1 transition-all duration-500">
                {isOptimized ? "8.45%" : "5.08%"}
              </p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Inflation Hedge</span>
              <p className="text-lg font-bold text-white mt-1 transition-all duration-500">
                {isOptimized ? "OPTIMAL" : "PARTIAL"}
              </p>
            </div>
          </div>

          {/* Asset Rows Mockup */}
          <div className="space-y-2.5 text-left">
            {currentAssets.map((asset) => (
              <div
                key={asset.name}
                className="flex items-center justify-between p-3.5 bg-surface-950/60 border border-white/5 rounded-xl transition-all duration-500 hover:bg-white/[0.03]"
              >
                <div>
                  <h4 className="text-sm font-semibold text-white">{asset.name}</h4>
                  <span className="text-[10px] text-slate-500 capitalize">{asset.class}</span>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-200">
                      {asset.value === 0 ? "₹0" : formatINR(asset.value)}
                    </p>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-md min-w-[76px] text-center ${asset.color}`}>
                    {asset.action}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Board */}
      <section className="relative mx-auto max-w-4xl px-4 py-8">
        <div className="grid max-w-4xl gap-4 sm:grid-cols-3">
          {[
            { label: "Sample portfolio value", value: formatINR(15250000, { compact: true }) },
            { label: "Gold tracked in", value: "kg" },
            { label: "Asset currency", value: "INR only" },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className="glass-card p-5 opacity-0 animate-fade-up border border-white/5"
              style={{ animationDelay: `${320 + i * 60}ms`, animationFillMode: "forwards" }}
            >
              <p className="stat-value">{stat.value}</p>
              <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Section */}
      <section id="features" className="relative mx-auto max-w-7xl px-4 py-20 md:px-8">
        <h2 className="text-center font-display text-4xl font-bold text-white glass-text">Built for Indian portfolios</h2>
        <p className="mx-auto mt-3 max-w-lg text-center text-slate-400">
          Every calculation, projection, and card displays values in ₹. Precious metals use kilograms.
        </p>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} {...f} delay={i * 60} />
          ))}
        </div>
      </section>

      {/* Call to action section */}
      <section className="relative mx-auto max-w-3xl px-4 pb-28 md:px-8">
        <div className="glass-card overflow-hidden p-10 text-center shadow-glow border border-white/10">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-amber-500/5 pointer-events-none" />
          <div className="relative">
            <h2 className="font-display text-3xl font-bold text-white glass-text">Ready to grow your wealth in ₹?</h2>
            <p className="mt-3 text-slate-400">Register, enter holdings in Rupees & kg, get AI guidance in minutes.</p>
            <Link to={user ? "/dashboard" : "/register"} className="btn-primary mt-8 inline-block px-8 py-3 shadow-glow">
              {user ? "View AI Insights" : "Create Account"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
