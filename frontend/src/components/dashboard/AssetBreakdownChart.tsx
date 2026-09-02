import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { AssetCategory, PersonalAsset } from '../../types/portfolio';
import { PieChart as PieIcon, Layers } from 'lucide-react';

interface AssetBreakdownChartProps {
  assets: PersonalAsset[];
}

interface CategoryAggregate {
  name: AssetCategory;
  value: number;
  color: string;
  percentage: number;
  itemCount: number;
}

export const CATEGORY_COLORS: Record<AssetCategory, string> = {
  'Appreciating Assets': '#10B981', // Emerald
  'Lifestyle & Depreciating': '#F43F5E', // Rose
  'Inflation Hedges': '#F59E0B', // Amber
  'Liquid Cash': '#3B82F6', // Blue
};

export const AssetBreakdownChart: React.FC<AssetBreakdownChartProps> = ({ assets }) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const { categoryData, totalNetWorth } = useMemo(() => {
    const total = assets.reduce((sum, asset) => sum + asset.currentValue, 0);

    const categories: AssetCategory[] = [
      'Appreciating Assets',
      'Lifestyle & Depreciating',
      'Inflation Hedges',
      'Liquid Cash',
    ];

    const aggregated: CategoryAggregate[] = categories.map((cat) => {
      const catAssets = assets.filter((a) => a.category === cat);
      const val = catAssets.reduce((sum, a) => sum + a.currentValue, 0);
      return {
        name: cat,
        value: val,
        color: CATEGORY_COLORS[cat],
        percentage: total > 0 ? (val / total) * 100 : 0,
        itemCount: catAssets.length,
      };
    });

    return { categoryData: aggregated, totalNetWorth: total };
  }, [assets]);

  const activeCategory = activeIndex !== null ? categoryData[activeIndex] : null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col justify-between h-full text-slate-100 transition-all duration-300 hover:border-slate-700/80">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <PieIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-lg tracking-tight">Asset Allocation</h3>
            <p className="text-xs text-slate-400">Categorized portfolio composition</p>
          </div>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
          {assets.length} Assets
        </span>
      </div>

      {/* Donut Chart with Center Hole Callout */}
      <div className="relative w-full h-[240px] flex items-center justify-center my-2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categoryData}
              cx="50%"
              cy="50%"
              innerRadius={72}
              outerRadius={98}
              paddingAngle={4}
              dataKey="value"
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              animationDuration={800}
            >
              {categoryData.map((entry, index) => {
                const isDimmed = activeIndex !== null && activeIndex !== index;
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    opacity={isDimmed ? 0.35 : 1}
                    stroke="#0F172A"
                    strokeWidth={2}
                    className="transition-all duration-300 cursor-pointer outline-none"
                    style={{
                      filter: activeIndex === index ? `drop-shadow(0 0 10px ${entry.color}80)` : 'none',
                    }}
                  />
                );
              })}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as CategoryAggregate;
                  return (
                    <div className="bg-slate-900/95 border border-slate-700/80 rounded-xl p-3 shadow-2xl backdrop-blur-md text-xs">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: data.color }}
                        />
                        <span className="font-semibold text-slate-100">{data.name}</span>
                      </div>
                      <p className="text-slate-200 font-mono text-sm font-bold">
                        {formatCurrency(data.value)}
                      </p>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        {data.percentage.toFixed(1)}% of Net Worth ({data.itemCount} items)
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Hole Callout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[11px] uppercase tracking-wider font-medium text-slate-400">
            {activeCategory ? activeCategory.name : 'Total Net Worth'}
          </span>
          <span className="text-xl font-bold text-slate-100 font-mono tracking-tight mt-0.5">
            {formatCurrency(activeCategory ? activeCategory.value : totalNetWorth)}
          </span>
          <span className="text-[11px] font-medium text-emerald-400 mt-0.5">
            {activeCategory
              ? `${activeCategory.percentage.toFixed(1)}% share`
              : '100% Allocated'}
          </span>
        </div>
      </div>

      {/* Scannable Legend (2-Column Grid) */}
      <div className="grid grid-cols-2 gap-2.5 mt-2">
        {categoryData.map((cat, idx) => {
          const isActive = activeIndex === idx;
          const isDimmed = activeIndex !== null && activeIndex !== idx;

          return (
            <div
              key={cat.name}
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
              className={`p-2.5 rounded-xl border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                isActive
                  ? 'bg-slate-800/90 border-slate-600 shadow-lg scale-[1.02]'
                  : isDimmed
                  ? 'bg-slate-900/30 border-slate-800/40 opacity-40'
                  : 'bg-slate-800/40 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-xs font-medium text-slate-200 truncate" title={cat.name}>
                    {cat.name}
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400 font-mono">
                  {cat.percentage.toFixed(0)}%
                </span>
              </div>
              <div className="flex items-baseline justify-between mt-0.5">
                <span className="text-xs font-bold font-mono text-slate-100">
                  {formatCurrency(cat.value)}
                </span>
                <span className="text-[10px] text-slate-400">
                  {cat.itemCount} asset{cat.itemCount !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
