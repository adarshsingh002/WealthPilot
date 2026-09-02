import React, { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import { PersonalAsset, MonthlyTrajectoryPoint } from '../../types/portfolio';
import { TrendingUp, Eye, EyeOff, Sparkles, ShieldAlert } from 'lucide-react';

interface ProjectionChartProps {
  assets: PersonalAsset[];
}

export const ProjectionChart: React.FC<ProjectionChartProps> = ({ assets }) => {
  const [showConfidenceBounds, setShowConfidenceBounds] = useState<boolean>(true);

  // Compute baseline V0 and projected V12m
  const { v0, v12m, projectedData } = useMemo(() => {
    const totalCurrent = assets.reduce((sum, a) => sum + a.currentValue, 0);
    const totalProjected = assets.reduce((sum, a) => sum + a.projectedValue12m, 0);

    const points: (MonthlyTrajectoryPoint & {
      confidenceSpreadRange: [number, number];
    })[] = [];

    // Safety check for ratio calculation
    const ratio = totalCurrent > 0 ? totalProjected / totalCurrent : 1;

    for (let month = 0; month <= 12; month++) {
      const t = month / 12;
      // Exponential compound growth interpolation: V(t) = V0 * (V12m / V0)^t
      const projectedNetWorth = totalCurrent * Math.pow(ratio, t);

      // Uncertainty spread = 0.025 * sqrt(month)
      const uncertaintySpread = 0.025 * Math.sqrt(month);
      const optimisticBound = projectedNetWorth * (1 + uncertaintySpread);
      const conservativeBound = projectedNetWorth * (1 - uncertaintySpread);

      points.push({
        month: month === 0 ? 'Now' : `M${month}`,
        baselineNetWorth: totalCurrent,
        projectedNetWorth: Math.round(projectedNetWorth),
        optimisticBound: Math.round(optimisticBound),
        conservativeBound: Math.round(conservativeBound),
        confidenceSpreadRange: [Math.round(conservativeBound), Math.round(optimisticBound)],
      });
    }

    return {
      v0: totalCurrent,
      v12m: totalProjected,
      projectedData: points,
    };
  }, [assets]);

  const totalGrowthPct = v0 > 0 ? ((v12m - v0) / v0) * 100 : 0;
  const isPositiveGrowth = totalGrowthPct >= 0;

  const formatYAxis = (value: number) => {
    if (value >= 10_000_000) {
      return `₹${(value / 10_000_000).toFixed(1)}Cr`;
    }
    if (value >= 100_000) {
      return `₹${(value / 100_000).toFixed(1)}L`;
    }
    if (value >= 1_000) {
      return `₹${(value / 1_000).toFixed(0)}k`;
    }
    return `₹${value}`;
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col justify-between h-full text-slate-100 transition-all duration-300 hover:border-slate-700/80">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-100 text-lg tracking-tight">
                12-Month Net Worth Forecast
              </h3>
              <span className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                <Sparkles className="w-3 h-3" /> Compound Model
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Exponential yield trajectory with algorithmic confidence bounds
            </p>
          </div>
        </div>

        {/* Toggle Button for Confidence Bounds */}
        <button
          onClick={() => setShowConfidenceBounds((prev) => !prev)}
          className={`flex items-center gap-2 text-xs font-medium px-3.5 py-1.5 rounded-xl border transition-all duration-200 ${
            showConfidenceBounds
              ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40 shadow-sm hover:bg-indigo-600/30'
              : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          {showConfidenceBounds ? (
            <>
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              <span>Funnel Bounds Visible</span>
            </>
          ) : (
            <>
              <EyeOff className="w-3.5 h-3.5 text-slate-400" />
              <span>Funnel Bounds Hidden</span>
            </>
          )}
        </button>
      </div>

      {/* Recharts Area Chart */}
      <div className="w-full h-[280px] my-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={projectedData}
            margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
          >
            <defs>
              {/* Primary Projected Line Gradient */}
              <linearGradient id="projectedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
              </linearGradient>

              {/* Confidence Bounds Band Gradient */}
              <linearGradient id="confidenceFunnelGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#818CF8" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#818CF8" stopOpacity={0.05} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />

            <XAxis
              dataKey="month"
              stroke="#64748B"
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
            />
            <YAxis
              stroke="#64748B"
              fontSize={11}
              tickFormatter={formatYAxis}
              tickLine={false}
              axisLine={false}
              domain={['auto', 'auto']}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as MonthlyTrajectoryPoint;
                  const diffFromBaseline = data.projectedNetWorth - data.baselineNetWorth;
                  const diffPct = (diffFromBaseline / data.baselineNetWorth) * 100;

                  return (
                    <div className="bg-slate-900/95 border border-slate-700/90 rounded-xl p-3.5 shadow-2xl backdrop-blur-md text-xs space-y-1.5 min-w-[210px]">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-1.5">
                        <span className="font-bold text-slate-100">{data.month} Trajectory</span>
                        <span
                          className={`font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                            diffFromBaseline >= 0
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {diffFromBaseline >= 0 ? '+' : ''}
                          {diffPct.toFixed(1)}%
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Baseline (Now):</span>
                        <span className="font-mono text-slate-300">
                          {formatCurrency(data.baselineNetWorth)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-indigo-400 font-medium">Projected:</span>
                        <span className="font-mono font-bold text-indigo-300">
                          {formatCurrency(data.projectedNetWorth)}
                        </span>
                      </div>

                      {showConfidenceBounds && (
                        <div className="pt-1.5 border-t border-slate-800/80 text-[11px] space-y-1">
                          <div className="flex items-center justify-between text-emerald-400/90">
                            <span>Optimistic (+Bound):</span>
                            <span className="font-mono">{formatCurrency(data.optimisticBound)}</span>
                          </div>
                          <div className="flex items-center justify-between text-amber-400/90">
                            <span>Conservative (-Bound):</span>
                            <span className="font-mono">{formatCurrency(data.conservativeBound)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* Baseline Net Worth Reference Line */}
            <ReferenceLine
              y={v0}
              stroke="#64748B"
              strokeDasharray="4 4"
              label={{
                value: `Baseline (${formatYAxis(v0)})`,
                fill: '#94A3B8',
                fontSize: 10,
                position: 'insideBottomRight',
              }}
            />

            {/* Confidence Funnel Band Area */}
            {showConfidenceBounds && (
              <Area
                type="monotone"
                dataKey="confidenceSpreadRange"
                stroke="#818CF8"
                strokeDasharray="2 2"
                strokeWidth={1}
                fill="url(#confidenceFunnelGradient)"
                animationDuration={1000}
              />
            )}

            {/* Primary Projected Net Worth Line */}
            <Area
              type="monotone"
              dataKey="projectedNetWorth"
              stroke="#6366F1"
              strokeWidth={3}
              fill="url(#projectedGradient)"
              activeDot={{ r: 6, fill: '#818CF8', stroke: '#0F172A', strokeWidth: 2 }}
              animationDuration={1200}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Info Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800 text-xs">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="w-2.5 h-0.5 bg-indigo-500 rounded-full" /> Projected Curve
          </span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="w-2.5 h-0.5 bg-slate-500 border-dashed rounded-full" /> Baseline
          </span>
          {showConfidenceBounds && (
            <span className="flex items-center gap-1.5 text-indigo-300">
              <span className="w-2.5 h-2.5 bg-indigo-500/20 border border-indigo-400 rounded-sm" /> Confidence Funnel
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
          <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
          <span>Compound Model | Spread &plusmn;2.5% &radic;month</span>
        </div>
      </div>
    </div>
  );
};
