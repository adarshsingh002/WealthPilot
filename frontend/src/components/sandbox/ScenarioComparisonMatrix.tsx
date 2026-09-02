import React from "react";
import { SavedScenario, SimulationResult } from "../../lib/types/scenario";
import { Scale, Check, X, ArrowUpRight, ArrowDownRight, Layers } from "lucide-react";

interface ScenarioComparisonMatrixProps {
  allScenarios: SavedScenario[];
  activeScenario: SavedScenario | null;
  activeSimulation: SimulationResult | null;
  comparedScenarios: Array<{ scenario: SavedScenario; simulation: SimulationResult }>;
  onSelectCompareIds: (ids: string[]) => void;
}

export const ScenarioComparisonMatrix: React.FC<ScenarioComparisonMatrixProps> = ({
  allScenarios,
  activeScenario,
  activeSimulation,
  comparedScenarios,
  onSelectCompareIds,
}) => {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getMetricPoint = (simulation: SimulationResult, monthTarget: number) => {
    return (
      simulation.trajectory.find((p) => p.month === monthTarget) ||
      simulation.trajectory[simulation.trajectory.length - 1]
    );
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 text-slate-100">
      {/* Header & Scenario Selection */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-lg tracking-tight">
              Side-by-Side Scenario Comparison Matrix
            </h3>
            <p className="text-xs text-slate-400">
              Multi-horizon comparative financial matrix (Baseline vs. Branch Scenarios)
            </p>
          </div>
        </div>

        {/* Multi-Select Scenario Selector Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 text-[11px] mr-1">Compare Scenarios:</span>
          {allScenarios.map((sc) => {
            const isCompared = comparedScenarios.some((c) => c.scenario.id === sc.id);
            return (
              <button
                key={sc.id}
                onClick={() => {
                  const currentIds = comparedScenarios.map((c) => c.scenario.id);
                  if (isCompared) {
                    if (currentIds.length > 1) {
                      onSelectCompareIds(currentIds.filter((id) => id !== sc.id));
                    }
                  } else {
                    if (currentIds.length < 3) {
                      onSelectCompareIds([...currentIds, sc.id]);
                    }
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all flex items-center gap-1 ${
                  isCompared
                    ? "bg-purple-600/30 border-purple-500 text-purple-300"
                    : "bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {isCompared ? <Check className="w-3 h-3 text-purple-400" /> : <Layers className="w-3 h-3" />}
                <span>{sc.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Matrix Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="py-3.5 px-4 font-semibold">Financial Metric</th>
              <th className="py-3.5 px-4 text-slate-400 border-l border-slate-800">Pinned Baseline</th>
              {comparedScenarios.map((item) => (
                <th key={item.scenario.id} className="py-3.5 px-4 font-bold text-indigo-300 border-l border-slate-800">
                  {item.scenario.title}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800/60 font-mono">
            {/* 1-Year (12M) Net Worth */}
            <tr className="hover:bg-slate-800/20">
              <td className="py-3 px-4 font-sans font-medium text-slate-200">1-Year (12M) Net Worth</td>
              <td className="py-3 px-4 text-slate-400 border-l border-slate-800">
                {activeSimulation ? formatCurrency(getMetricPoint(activeSimulation, 12).baselineNetWorth) : "-"}
              </td>
              {comparedScenarios.map((item) => {
                const point = getMetricPoint(item.simulation, 12);
                const isPos = point.deltaNetWorth >= 0;
                return (
                  <td key={item.scenario.id} className="py-3 px-4 font-bold border-l border-slate-800 text-slate-100">
                    <div>{formatCurrency(point.simulatedNetWorth)}</div>
                    <div className={`text-[10px] font-semibold ${isPos ? "text-emerald-400" : "text-rose-400"}`}>
                      {isPos ? "+" : ""}{formatCurrency(point.deltaNetWorth)}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* 5-Year (60M) Net Worth */}
            <tr className="hover:bg-slate-800/20">
              <td className="py-3 px-4 font-sans font-medium text-slate-200">5-Year (60M) Net Worth</td>
              <td className="py-3 px-4 text-slate-400 border-l border-slate-800">
                {activeSimulation ? formatCurrency(getMetricPoint(activeSimulation, 60).baselineNetWorth) : "-"}
              </td>
              {comparedScenarios.map((item) => {
                const point = getMetricPoint(item.simulation, 60);
                const isPos = point.deltaNetWorth >= 0;
                return (
                  <td key={item.scenario.id} className="py-3 px-4 font-bold border-l border-slate-800 text-slate-100">
                    <div>{formatCurrency(point.simulatedNetWorth)}</div>
                    <div className={`text-[10px] font-semibold ${isPos ? "text-emerald-400" : "text-rose-400"}`}>
                      {isPos ? "+" : ""}{formatCurrency(point.deltaNetWorth)}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* 10-Year (120M) Net Worth */}
            <tr className="hover:bg-slate-800/20">
              <td className="py-3 px-4 font-sans font-medium text-slate-200">10-Year (120M) Net Worth</td>
              <td className="py-3 px-4 text-slate-400 border-l border-slate-800">
                {activeSimulation ? formatCurrency(getMetricPoint(activeSimulation, 120).baselineNetWorth) : "-"}
              </td>
              {comparedScenarios.map((item) => {
                const point = getMetricPoint(item.simulation, 120);
                const isPos = point.deltaNetWorth >= 0;
                return (
                  <td key={item.scenario.id} className="py-3 px-4 font-bold border-l border-slate-800 text-slate-100">
                    <div>{formatCurrency(point.simulatedNetWorth)}</div>
                    <div className={`text-[10px] font-semibold ${isPos ? "text-emerald-400" : "text-rose-400"}`}>
                      {isPos ? "+" : ""}{formatCurrency(point.deltaNetWorth)}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* 30-Year (360M) Net Worth */}
            <tr className="hover:bg-slate-800/20">
              <td className="py-3 px-4 font-sans font-medium text-slate-200">30-Year (Retirement) Net Worth</td>
              <td className="py-3 px-4 text-slate-400 border-l border-slate-800">
                {activeSimulation ? formatCurrency(getMetricPoint(activeSimulation, 360).baselineNetWorth) : "-"}
              </td>
              {comparedScenarios.map((item) => {
                const point = getMetricPoint(item.simulation, 360);
                const isPos = point.deltaNetWorth >= 0;
                return (
                  <td key={item.scenario.id} className="py-3 px-4 font-bold border-l border-slate-800 text-slate-100">
                    <div>{formatCurrency(point.simulatedNetWorth)}</div>
                    <div className={`text-[10px] font-semibold ${isPos ? "text-emerald-400" : "text-rose-400"}`}>
                      {isPos ? "+" : ""}{formatCurrency(point.deltaNetWorth)}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Emergency Liquid Runway */}
            <tr className="hover:bg-slate-800/20">
              <td className="py-3 px-4 font-sans font-medium text-slate-200">Liquid Emergency Runway</td>
              <td className="py-3 px-4 text-slate-400 border-l border-slate-800">
                {activeSimulation ? `${getMetricPoint(activeSimulation, 12).baselineRunwayMonths} mos` : "-"}
              </td>
              {comparedScenarios.map((item) => {
                const point = getMetricPoint(item.simulation, 12);
                const isPos = point.deltaRunwayMonths >= 0;
                return (
                  <td key={item.scenario.id} className="py-3 px-4 font-bold border-l border-slate-800 text-slate-100">
                    <div>{point.simulatedRunwayMonths} mos</div>
                    <div className={`text-[10px] font-semibold ${isPos ? "text-emerald-400" : "text-amber-400"}`}>
                      {isPos ? "+" : ""}{point.deltaRunwayMonths} mos delta
                    </div>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
