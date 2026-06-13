import { RecommendationItem } from "../lib/types";

interface RecommendationTableProps {
  recommendations: RecommendationItem[];
}

const badgeStyles: Record<RecommendationItem["action"], string> = {
  buy: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-500/10",
  hold: "bg-amber-500/20 text-amber-300 border border-amber-500/40",
  sell: "bg-rose-500/20 text-rose-300 border border-rose-500/40",
};

export default function RecommendationTable({ recommendations }: RecommendationTableProps) {
  return (
    <section className="glass-card p-4">
      <h2 className="mb-4 text-lg font-semibold text-white">Asset Recommendations</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-400">
            <tr>
              <th className="pb-3">Asset ID</th>
              <th className="pb-3">Class</th>
              <th className="pb-3">Action</th>
              <th className="pb-3">Projected 12M Return</th>
              <th className="pb-3">Rationale</th>
            </tr>
          </thead>
          <tbody className="text-slate-100">
            {recommendations.map((item) => (
              <tr key={item.asset_id} className="border-t border-slate-800">
                <td className="py-3">{item.asset_id}</td>
                <td className="py-3 capitalize">{item.asset_class.replace("_", " ")}</td>
                <td className="py-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold uppercase ${badgeStyles[item.action]}`}>
                    {item.action}
                  </span>
                </td>
                <td className="py-3 font-medium text-emerald-300/90">{item.projected_12m_return_pct ?? 0}%</td>
                <td className="py-3 text-slate-300">{item.rationale}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
