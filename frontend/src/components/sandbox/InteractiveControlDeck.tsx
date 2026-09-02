import React from "react";
import {
  ScenarioModifier,
  CashFlowDelta,
  LumpSumTransfer,
  MacroMultipliers,
  ScenarioCategory,
} from "../../lib/types/scenario";
import {
  Sliders,
  Sparkles,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
  DollarSign,
  Briefcase,
  Home,
  ShieldAlert,
  Calendar,
} from "lucide-react";

interface InteractiveControlDeckProps {
  modifiers: ScenarioModifier;
  onChangeModifiers: (newModifiers: ScenarioModifier) => void;
  onApplyPreset: (title: string, category: ScenarioCategory, modifiers: ScenarioModifier) => void;
}

export const PRESET_STARTERS = [
  {
    id: "preset_sabbatical",
    title: "6-Month Career Break",
    subtitle: "Pause salary & maintain ₹1.2L/mo burn",
    category: "CAREER" as ScenarioCategory,
    icon: Briefcase,
    color: "from-purple-600/20 to-indigo-600/20 border-purple-500/30 text-purple-300",
    modifiers: {
      cashFlowDeltas: [
        {
          id: "cf_sab_inc",
          label: "Salary Pause (Sabbatical)",
          type: "expense" as const,
          monthlyAmount: 200000,
          startMonth: 1,
          endMonth: 6,
        },
      ],
      lumpSumTransfers: [],
      macroMultipliers: { inflationDeltaPct: 1.0, equityShockPct: 0, realEstateAdjustmentPct: 0 },
      debtModifications: [],
    },
  },
  {
    id: "preset_sell_suv",
    title: "Sell SUV & Invest Capital",
    subtitle: "Liquidate ₹35L vehicle (-10% tax) at Month 2",
    category: "REAL_ESTATE" as ScenarioCategory,
    icon: Home,
    color: "from-emerald-600/20 to-teal-600/20 border-emerald-500/30 text-emerald-300",
    modifiers: {
      cashFlowDeltas: [],
      lumpSumTransfers: [
        {
          id: "ls_suv",
          label: "Sell SUV Capital Return",
          month: 2,
          amount: 3500000,
          capitalGainsTaxPct: 10,
        },
      ],
      macroMultipliers: { inflationDeltaPct: 0, equityShockPct: 0, realEstateAdjustmentPct: 0 },
      debtModifications: [],
    },
  },
  {
    id: "preset_market_shock",
    title: "10% Real Estate Correction",
    subtitle: "Simulate -10% property value drop & +2% inflation",
    category: "MARKET_SHOCK" as ScenarioCategory,
    icon: ShieldAlert,
    color: "from-amber-600/20 to-rose-600/20 border-amber-500/30 text-amber-300",
    modifiers: {
      cashFlowDeltas: [],
      lumpSumTransfers: [],
      macroMultipliers: { inflationDeltaPct: 2.0, equityShockPct: -15, realEstateAdjustmentPct: -10 },
      debtModifications: [],
    },
  },
];

export const InteractiveControlDeck: React.FC<InteractiveControlDeckProps> = ({
  modifiers,
  onChangeModifiers,
  onApplyPreset,
}) => {
  const updateMacro = (key: keyof MacroMultipliers, value: number) => {
    onChangeModifiers({
      ...modifiers,
      macroMultipliers: {
        ...modifiers.macroMultipliers,
        [key]: value,
      },
    });
  };

  const addCashFlowDelta = () => {
    const newCF: CashFlowDelta = {
      id: `cf_${Date.now()}`,
      label: "Side Consulting Income",
      type: "income",
      monthlyAmount: 150000,
      startMonth: 3,
      endMonth: 12,
    };
    onChangeModifiers({
      ...modifiers,
      cashFlowDeltas: [...modifiers.cashFlowDeltas, newCF],
    });
  };

  const removeCashFlowDelta = (id: string) => {
    onChangeModifiers({
      ...modifiers,
      cashFlowDeltas: modifiers.cashFlowDeltas.filter((cf) => cf.id !== id),
    });
  };

  const addLumpSum = () => {
    const newLS: LumpSumTransfer = {
      id: `ls_${Date.now()}`,
      label: "Down Payment Outflow",
      month: 6,
      amount: -2500000,
      capitalGainsTaxPct: 0,
    };
    onChangeModifiers({
      ...modifiers,
      lumpSumTransfers: [...modifiers.lumpSumTransfers, newLS],
    });
  };

  const removeLumpSum = (id: string) => {
    onChangeModifiers({
      ...modifiers,
      lumpSumTransfers: modifiers.lumpSumTransfers.filter((ls) => ls.id !== id),
    });
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6 text-slate-100">
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-lg tracking-tight">
              Interactive Scenario Control Deck
            </h3>
            <p className="text-xs text-slate-400">
              Apply cash flow rules, macro shocks, and lump-sum events
            </p>
          </div>
        </div>
      </div>

      {/* Preset Quick-Starters Section */}
      <div className="space-y-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Preset Quick-Starters
        </span>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PRESET_STARTERS.map((preset) => {
            const IconComponent = preset.icon;
            return (
              <button
                key={preset.id}
                onClick={() => onApplyPreset(preset.title, preset.category, preset.modifiers)}
                className={`p-3.5 rounded-xl border bg-gradient-to-br ${preset.color} text-left transition-all duration-200 hover:scale-[1.02] shadow-md flex flex-col justify-between space-y-2`}
              >
                <div className="flex items-center gap-2">
                  <IconComponent className="w-4 h-4 shrink-0" />
                  <span className="font-bold text-xs text-slate-100">{preset.title}</span>
                </div>
                <p className="text-[11px] text-slate-300/90 leading-tight">{preset.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Macro Multipliers Deck */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-4">
        <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-emerald-400" /> Macro Shock Parameters
        </span>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Equity Shock % */}
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Equity Shock %</span>
              <span className="font-mono font-bold text-indigo-400">
                {modifiers.macroMultipliers.equityShockPct >= 0 ? "+" : ""}
                {modifiers.macroMultipliers.equityShockPct}%
              </span>
            </div>
            <input
              type="range"
              min="-40"
              max="30"
              step="1"
              value={modifiers.macroMultipliers.equityShockPct}
              onChange={(e) => updateMacro("equityShockPct", Number(e.target.value))}
              className="w-full accent-indigo-500 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Inflation Delta % */}
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Inflation Delta %</span>
              <span className="font-mono font-bold text-amber-400">
                +{modifiers.macroMultipliers.inflationDeltaPct}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="0.5"
              value={modifiers.macroMultipliers.inflationDeltaPct}
              onChange={(e) => updateMacro("inflationDeltaPct", Number(e.target.value))}
              className="w-full accent-amber-500 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Real Estate Adj % */}
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Real Estate Adj %</span>
              <span className="font-mono font-bold text-emerald-400">
                {modifiers.macroMultipliers.realEstateAdjustmentPct >= 0 ? "+" : ""}
                {modifiers.macroMultipliers.realEstateAdjustmentPct}%
              </span>
            </div>
            <input
              type="range"
              min="-30"
              max="20"
              step="1"
              value={modifiers.macroMultipliers.realEstateAdjustmentPct}
              onChange={(e) => updateMacro("realEstateAdjustmentPct", Number(e.target.value))}
              className="w-full accent-emerald-500 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Cash Flow Deltas Manager */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-purple-400" /> Recurring Cash Flow Deltas
          </span>
          <button
            onClick={addCashFlowDelta}
            className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
          >
            <Plus className="w-3 h-3" /> Add Cash Flow
          </button>
        </div>

        <div className="space-y-2">
          {modifiers.cashFlowDeltas.length === 0 ? (
            <div className="text-center py-3 text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
              No cash flow deltas configured.
            </div>
          ) : (
            modifiers.cashFlowDeltas.map((cf) => (
              <div
                key={cf.id}
                className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`p-1.5 rounded-lg border text-xs ${
                      cf.type === "income"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    }`}
                  >
                    {cf.type === "income" ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                  </span>
                  <input
                    type="text"
                    value={cf.label}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChangeModifiers({
                        ...modifiers,
                        cashFlowDeltas: modifiers.cashFlowDeltas.map((item) =>
                          item.id === cf.id ? { ...item, label: val } : item
                        ),
                      });
                    }}
                    className="bg-transparent border-b border-slate-700 text-slate-200 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <span className="text-slate-400 font-mono">₹</span>
                    <input
                      type="number"
                      value={cf.monthlyAmount}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        onChangeModifiers({
                          ...modifiers,
                          cashFlowDeltas: modifiers.cashFlowDeltas.map((item) =>
                            item.id === cf.id ? { ...item, monthlyAmount: val } : item
                          ),
                        });
                      }}
                      className="w-16 bg-slate-900 font-mono text-slate-100 rounded px-1.5 py-0.5 border border-slate-700 text-xs"
                    />
                    <span className="text-slate-500">/mo</span>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <span>M{cf.startMonth}</span>
                    <span>-</span>
                    <span>{cf.endMonth ? `M${cf.endMonth}` : "Perpetual"}</span>
                  </div>

                  <button
                    onClick={() => removeCashFlowDelta(cf.id)}
                    className="text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Lump-Sum Transfers Manager */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 text-emerald-400" /> Lump-Sum Events & Capital Transfers
          </span>
          <button
            onClick={addLumpSum}
            className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
          >
            <Plus className="w-3 h-3" /> Add Lump Sum
          </button>
        </div>

        <div className="space-y-2">
          {modifiers.lumpSumTransfers.length === 0 ? (
            <div className="text-center py-3 text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
              No lump-sum events configured.
            </div>
          ) : (
            modifiers.lumpSumTransfers.map((ls) => (
              <div
                key={ls.id}
                className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={ls.label}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChangeModifiers({
                        ...modifiers,
                        lumpSumTransfers: modifiers.lumpSumTransfers.map((item) =>
                          item.id === ls.id ? { ...item, label: val } : item
                        ),
                      });
                    }}
                    className="bg-transparent border-b border-slate-700 text-slate-200 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <span className="text-slate-400 font-mono">₹</span>
                    <input
                      type="number"
                      value={ls.amount}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        onChangeModifiers({
                          ...modifiers,
                          lumpSumTransfers: modifiers.lumpSumTransfers.map((item) =>
                            item.id === ls.id ? { ...item, amount: val } : item
                          ),
                        });
                      }}
                      className="w-20 bg-slate-900 font-mono text-slate-100 rounded px-1.5 py-0.5 border border-slate-700 text-xs"
                    />
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <span>Month</span>
                    <input
                      type="number"
                      value={ls.month}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        onChangeModifiers({
                          ...modifiers,
                          lumpSumTransfers: modifiers.lumpSumTransfers.map((item) =>
                            item.id === ls.id ? { ...item, month: val } : item
                          ),
                        });
                      }}
                      className="w-12 bg-slate-900 font-mono text-slate-100 rounded px-1 py-0.5 border border-slate-700 text-xs"
                    />
                  </div>

                  <button
                    onClick={() => removeLumpSum(ls.id)}
                    className="text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
