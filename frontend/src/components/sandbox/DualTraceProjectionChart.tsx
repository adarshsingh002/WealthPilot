import React, { useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { SimulationTrajectoryPoint } from "../../lib/types/scenario";
import { TrendingUp, Sparkles, Milestone } from "lucide-react";

interface DualTraceProjectionChartProps {
  trajectory: SimulationTrajectoryPoint[];
  scenarioTitle: string;
}

export const DualTraceProjectionChart: React.FC<DualTraceProjectionChartProps> = ({
  trajectory,
  scenarioTitle,
}) => {
  const [horizonMonths, setHorizonMonths] = useState<number>(60); // 5-Year default

  const filteredTrajectory = useMemo(() => {
    return trajectory.filter((point) => point.month <= horizonMonths);
  }, [trajectory, horizonMonths]);

  const milestones = useMemo(() => {
    return filteredTrajectory.filter((point) => point.milestone !== null);
  }, [filteredTrajectory]);

  const formatYAxis = (value: number) => {
    const absVal = Math.abs(value);
    if (absVal >= 10_000_000) {
      return `₹${(value / 10_000_000).toFixed(1)}Cr`;
    }
    if (absVal >= 100_000) {
      return `₹${(value / 100_000).toFixed(1)}L`;
    }
    if (absVal >= 1_000) {
      return `₹${(value / 1_000).toFixed(0)}k`;
    }
    return `₹${value}`;
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 text-slate-100 flex flex-col justify-between h-full">
      {/* Header & Horizon Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-lg tracking-tight">
              Dual-Trace Net Worth Trajectory
            </h3>
            <p className="text-xs text-slate-400">
              Comparing Baseline vs. <span className="text-indigo-300 font-semibold">{scenarioTitle}</span>
            </p>
          </div>
        </div>

        {/* Time Horizon Selector Buttons */}
        <div className="flex items-center gap-1 bg-slate-950/80 p-1 border border-slate-800 rounded-xl text-xs">
          {[
            { label: "1Y", months: 12 },
            { label: "5Y", months: 60 },
            { label: "10Y", months: 120 },
            { label: "30Y", months: 360 },
          ].map((h) => (
            <button
              key={h.label}
              onClick={() => setHorizonMonths(h.months)}
              className={`px-3 py-1 font-semibold rounded-lg transition-all ${
                horizonMonths === h.months
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {h.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dual Trace Area Chart */}
      <div className="w-full h-[300px] my-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filteredTrajectory} margin={{ top: 15, right: 15, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="simulatedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#818CF8" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#818CF8" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="baselineGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#64748B" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#64748B" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />

            <XAxis
              dataKey="label"
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
            />
            <YAxis
              stroke="#64748B"
              fontSize={11}
              tickFormatter={formatYAxis}
              tickLine={false}
              axisLine={false}
              domain={["auto", "auto"]}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as SimulationTrajectoryPoint;
                  const isPositiveDelta = data.deltaNetWorth >= 0;

                  return (
                    <div className="bg-slate-900/95 border border-slate-700/90 rounded-xl p-3.5 shadow-2xl backdrop-blur-md text-xs space-y-2 min-w-[220px]">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                        <span className="font-bold text-slate-100">{data.label} Projection</span>
                        <span
                          className={`font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                            isPositiveDelta
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                          }`}
                        >
                          {isPositiveDelta ? "+" : ""}
                          {formatCurrency(data.deltaNetWorth)}
                        </span>
                      </div>

                      <div className="space-y-1 font-mono">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Baseline Net Worth:</span>
                          <span className="text-slate-300">{formatCurrency(data.baselineNetWorth)}</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-indigo-400 font-medium">Simulated Net Worth:</span>
                          <span className="font-bold text-indigo-300">
                            {formatCurrency(data.simulatedNetWorth)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[11px]">
                          <span className="text-slate-400">Runway Delta:</span>
                          <span className={data.deltaRunwayMonths >= 0 ? "text-emerald-400" : "text-amber-400"}>
                            {data.deltaRunwayMonths >= 0 ? "+" : ""}
                            {data.deltaRunwayMonths} mos
                          </span>
                        </div>
                      </div>

                      {data.milestone && (
                        <div className="bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[10px] font-semibold p-1.5 rounded-lg flex items-center gap-1.5 mt-1">
                          <Milestone className="w-3 h-3 text-purple-400 shrink-0" />
                          <span>{data.milestone}</span>
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* Baseline Net Worth Trace */}
            <Area
              type="monotone"
              dataKey="baselineNetWorth"
              stroke="#64748B"
              strokeDasharray="4 4"
              strokeWidth={2}
              fill="url(#baselineGradient)"
              animationDuration={800}
            />

            {/* Simulated Scenario Net Worth Trace */}
            <Area
              type="monotone"
              dataKey="simulatedNetWorth"
              stroke="#818CF8"
              strokeWidth={3}
              fill="url(#simulatedGradient)"
              activeDot={{ r: 6, fill: '#818CF8', stroke: '#0F172A', strokeWidth: 2 }}
              animationDuration={1000}
            />

            {/* Milestone Annotations */}
            {milestones.map((m) => (
              <ReferenceLine
                key={`m_${m.month}`}
                x={m.label}
                stroke="#A855F7"
                strokeDasharray="2 2"
                label={{
                  value: m.milestone || "",
                  fill: "#C084FC",
                  fontSize: 10,
                  position: "top",
                }}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Info & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800 text-xs">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-indigo-300">
            <span className="w-2.5 h-0.5 bg-indigo-500 rounded-full" /> Simulated Scenario
          </span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="w-2.5 h-0.5 bg-slate-500 border-dashed rounded-full" /> Pinned Baseline
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-purple-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{milestones.length} Milestone Events Detected</span>
        </div>
      </div>
    </div>
  );
};
