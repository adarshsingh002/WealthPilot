import React, { useState } from 'react';
import { PersonalAsset } from '../../types/portfolio';
import { AssetBreakdownChart } from './AssetBreakdownChart';
import { ProjectionChart } from './ProjectionChart';
import {
  Wallet,
  TrendingUp,
  ShieldCheck,
  Flame,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Brain,
  Sliders,
  DollarSign,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';

// Comprehensive realistic mock assets dataset
export const INITIAL_MOCK_ASSETS: PersonalAsset[] = [
  {
    id: 'ast_01',
    name: 'Primary Residence (Mumbai)',
    category: 'Appreciating Assets',
    assetClass: 'real_estate',
    currentValue: 15000000, // ₹1.5 Cr
    projectedValue12m: 16350000, // +9.0%
    projectedChangePct: 9.0,
    predictionSource: 'ml_model',
    confidenceScore: 0.92,
  },
  {
    id: 'ast_02',
    name: 'Rental Apartment (Bangalore)',
    category: 'Appreciating Assets',
    assetClass: 'real_estate',
    currentValue: 6000000, // ₹60 Lakhs
    projectedValue12m: 6480000, // +8.0%
    projectedChangePct: 8.0,
    predictionSource: 'ml_model',
    confidenceScore: 0.88,
  },
  {
    id: 'ast_03',
    name: 'Luxury SUV',
    category: 'Lifestyle & Depreciating',
    assetClass: 'automobile',
    currentValue: 3500000, // ₹35 Lakhs
    projectedValue12m: 2975000, // -15.0%
    projectedChangePct: -15.0,
    predictionSource: 'ml_model',
    confidenceScore: 0.95,
  },
  {
    id: 'ast_04',
    name: 'Electric Sedan',
    category: 'Lifestyle & Depreciating',
    assetClass: 'automobile',
    currentValue: 2500000, // ₹25 Lakhs
    projectedValue12m: 2150000, // -14.0%
    projectedChangePct: -14.0,
    predictionSource: 'ml_model',
    confidenceScore: 0.91,
  },
  {
    id: 'ast_05',
    name: 'Physical Gold Bullion (1kg)',
    category: 'Inflation Hedges',
    assetClass: 'precious_metal',
    currentValue: 7500000, // ₹75 Lakhs
    projectedValue12m: 8100000, // +8.0%
    projectedChangePct: 8.0,
    predictionSource: 'ml_model',
    confidenceScore: 0.86,
  },
  {
    id: 'ast_06',
    name: 'Silver Bullion Coins',
    category: 'Inflation Hedges',
    assetClass: 'precious_metal',
    currentValue: 1500000, // ₹15 Lakhs
    projectedValue12m: 1605000, // +7.0%
    projectedChangePct: 7.0,
    predictionSource: 'fallback_heuristic',
    confidenceScore: 0.78,
  },
  {
    id: 'ast_07',
    name: 'High-Yield Savings Reserve',
    category: 'Liquid Cash',
    assetClass: 'cash',
    currentValue: 800000, // ₹8 Lakhs
    projectedValue12m: 836000, // +4.5%
    projectedChangePct: 4.5,
    predictionSource: 'fixed_yield',
    confidenceScore: 0.99,
  },
  {
    id: 'ast_08',
    name: 'Emergency Checking Account',
    category: 'Liquid Cash',
    assetClass: 'cash',
    currentValue: 400000, // ₹4 Lakhs
    projectedValue12m: 412000, // +3.0%
    projectedChangePct: 3.0,
    predictionSource: 'fixed_yield',
    confidenceScore: 0.99,
  },
  {
    id: 'ast_09',
    name: 'Indian Tech Mutual Fund',
    category: 'Appreciating Assets',
    assetClass: 'equity',
    currentValue: 2000000, // ₹20 Lakhs
    projectedValue12m: 2240000, // +12.0%
    projectedChangePct: 12.0,
    predictionSource: 'ml_model',
    confidenceScore: 0.84,
  },
  {
    id: 'ast_10',
    name: 'Nifty 50 Index ETF',
    category: 'Appreciating Assets',
    assetClass: 'equity',
    currentValue: 1000000, // ₹10 Lakhs
    projectedValue12m: 1080000, // +8.0%
    projectedChangePct: 8.0,
    predictionSource: 'ml_model',
    confidenceScore: 0.87,
  },
];

export const PersonalNetWorthDashboard: React.FC = () => {
  const [assets] = useState<PersonalAsset[]>(INITIAL_MOCK_ASSETS);
  const [monthlyBurnRate, setMonthlyBurnRate] = useState<number>(120000);

  // Component A: Metric Calculations
  const totalNetWorth = assets.reduce((sum, a) => sum + a.currentValue, 0);
  const projectedNetWorth12m = assets.reduce((sum, a) => sum + a.projectedValue12m, 0);
  const totalGainLoss = projectedNetWorth12m - totalNetWorth;
  const netWorthGrowthPct = totalNetWorth > 0 ? (totalGainLoss / totalNetWorth) * 100 : 0;

  // Liquid Cash Runway calculation
  const totalLiquidCash = assets
    .filter((a) => a.category === 'Liquid Cash')
    .reduce((sum, a) => sum + a.currentValue, 0);

  const emergencyRunwayMonths = monthlyBurnRate > 0 ? totalLiquidCash / monthlyBurnRate : 0;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-8 font-sans antialiased">
      {/* Dashboard Top Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500 shadow-lg shadow-indigo-500/20 text-white">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                WealthPilot
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  AI Projections Active
                </span>
              </h1>
              <p className="text-sm text-slate-400 mt-0.5">
                Personal Net Worth Tracker & 12-Month Exponential Forecast
              </p>
            </div>
          </div>
        </div>

        {/* Burn Rate Control Input & Add Asset Button */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Monthly Burn:</span>
            <span className="font-mono text-white font-semibold">₹</span>
            <input
              type="number"
              value={monthlyBurnRate}
              onChange={(e) => setMonthlyBurnRate(Math.max(1, Number(e.target.value)))}
              className="w-16 bg-slate-800 text-white font-mono rounded px-1.5 py-0.5 text-xs border border-slate-700 focus:outline-none focus:border-indigo-500"
            />
            <span className="text-slate-500">/mo</span>
          </div>

          <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/20 active:scale-95">
            <Plus className="w-4 h-4" /> Add Asset
          </button>
        </div>
      </div>

      {/* Component A: Top Metric KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Total Net Worth */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-slate-700 transition-all duration-300">
          <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Total Net Worth
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white font-mono tracking-tight">
            {formatCurrency(totalNetWorth)}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mt-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Across {assets.length} tracked asset holdings</span>
          </div>
        </div>

        {/* Card 2: 12-Month Projected Net Worth */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-slate-700 transition-all duration-300">
          <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              12-Month Projected Net Worth
            </span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-3">
            <div className="text-3xl font-extrabold text-white font-mono tracking-tight">
              {formatCurrency(projectedNetWorth12m)}
            </div>
            <div
              className={`flex items-center text-xs font-semibold px-2.5 py-1 rounded-full font-mono border ${
                netWorthGrowthPct >= 0
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
              }`}
            >
              {netWorthGrowthPct >= 0 ? (
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
              )}
              {netWorthGrowthPct >= 0 ? '+' : ''}
              {netWorthGrowthPct.toFixed(1)}%
            </div>
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Projected Net Yield:{' '}
            <span className={totalGainLoss >= 0 ? 'text-emerald-400 font-mono font-semibold' : 'text-rose-400 font-mono font-semibold'}>
              {totalGainLoss >= 0 ? '+' : ''}
              {formatCurrency(totalGainLoss)}
            </span>
          </div>
        </div>

        {/* Card 3: Emergency Runway */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-slate-700 transition-all duration-300">
          <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Emergency Runway
            </span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <div className="text-3xl font-extrabold text-white font-mono tracking-tight">
              {emergencyRunwayMonths.toFixed(1)}{' '}
              <span className="text-lg font-normal text-slate-400">Months</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400 mt-2">
            <span>Liquid Cash: {formatCurrency(totalLiquidCash)}</span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                emergencyRunwayMonths >= 6
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : emergencyRunwayMonths >= 3
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}
            >
              {emergencyRunwayMonths >= 6
                ? 'Safe (>6 mo)'
                : emergencyRunwayMonths >= 3
                ? 'Moderate (3-6 mo)'
                : 'Low (<3 mo)'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Charts Grid (2:3 Desktop Split) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Donut Asset Allocation (2 Cols) */}
        <div className="lg:col-span-2">
          <AssetBreakdownChart assets={assets} />
        </div>

        {/* 12M Trajectory Forecast Chart (3 Cols) */}
        <div className="lg:col-span-3">
          <ProjectionChart assets={assets} />
        </div>
      </div>

      {/* Detailed Holdings Explorer Table */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-lg tracking-tight">
                Holdings & Model Source Explorer
              </h3>
              <p className="text-xs text-slate-400">
                Detailed view of individual personal assets and confidence metrics
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Asset Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Current Value</th>
                <th className="py-3 px-4 text-right">12M Projection</th>
                <th className="py-3 px-4 text-right">Yield %</th>
                <th className="py-3 px-4 text-center">Prediction Source</th>
                <th className="py-3 px-4 text-right">Model Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {assets.map((asset) => {
                const isPositive = asset.projectedChangePct >= 0;

                return (
                  <tr
                    key={asset.id}
                    className="hover:bg-slate-800/30 transition-colors duration-150"
                  >
                    <td className="py-3.5 px-4 font-sans font-medium text-slate-100 flex items-center gap-2">
                      <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                      {asset.name}
                    </td>
                    <td className="py-3.5 px-4 font-sans">
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                        {asset.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-100">
                      {formatCurrency(asset.currentValue)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-indigo-300">
                      {formatCurrency(asset.projectedValue12m)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                          isPositive
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {isPositive ? '+' : ''}
                        {asset.projectedChangePct.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-sans">
                      {asset.predictionSource === 'ml_model' && (
                        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">
                          <Brain className="w-3 h-3 text-purple-400" /> ML Engine
                        </span>
                      )}
                      {asset.predictionSource === 'fallback_heuristic' && (
                        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                          Heuristic
                        </span>
                      )}
                      {asset.predictionSource === 'fixed_yield' && (
                        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                          <CheckCircle2 className="w-3 h-3 text-blue-400" /> Fixed Yield
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-12 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full"
                            style={{ width: `${asset.confidenceScore * 100}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {(asset.confidenceScore * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PersonalNetWorthDashboard;
