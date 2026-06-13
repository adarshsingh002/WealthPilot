import { formatINR, formatPercent } from "../lib/format";
import { PortfolioSummary } from "../lib/types";

interface SummaryCardsProps {
  summary: PortfolioSummary;
}

export default function SummaryCards({ summary }: SummaryCardsProps) {
  const cards = [
    { label: "Current Value", value: formatINR(summary.total_current_value), icon: "₹" },
    { label: "Projected (12M)", value: formatINR(summary.projected_total_value_12m), icon: "📈" },
    { label: "Expected Return", value: formatPercent(summary.expected_portfolio_return_pct_12m), icon: "%" },
    {
      label: "Allocation",
      value: summary.allocation_is_optimized ? "Optimized" : "Rebalance",
      icon: summary.allocation_is_optimized ? "✓" : "⚡",
      highlight: !summary.allocation_is_optimized,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, i) => (
        <article
          key={card.label}
          className="glass-card-hover p-5 opacity-0 animate-fade-up"
          style={{ animationDelay: `${i * 80}ms`, animationFillMode: "forwards" }}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{card.label}</p>
            <span className="text-lg opacity-60">{card.icon}</span>
          </div>
          <p
            className={`mt-3 font-display text-xl font-bold ${
              card.highlight ? "text-amber-400" : "text-white"
            }`}
          >
            {card.value}
          </p>
        </article>
      ))}
    </div>
  );
}
