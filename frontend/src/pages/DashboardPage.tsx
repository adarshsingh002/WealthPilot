import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ChartsPanel from "../components/ChartsPanel";
import RecommendationTable from "../components/RecommendationTable";
import SummaryCards from "../components/SummaryCards";
import { PersonalNetWorthDashboard } from "../components/dashboard/PersonalNetWorthDashboard";
import { fetchRecommendation } from "../lib/api";
import { RecommendationResponse } from "../lib/types";

type DashboardData = RecommendationResponse["data"] | null;

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<"forecast" | "analytics">("forecast");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DashboardData>(null);

  const recommendationCount = useMemo(() => data?.recommendations.length ?? 0, [data]);

  async function handleAnalyze() {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchRecommendation();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load recommendations.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 md:px-8">
      {/* View Switcher Bar */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab("forecast")}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 ${
            activeTab === "forecast"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
              : "bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800"
          }`}
        >
          12M Net Worth Forecast Dashboard
        </button>
        <button
          onClick={() => setActiveTab("analytics")}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 ${
            activeTab === "analytics"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
              : "bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800"
          }`}
        >
          Live AI Portfolio Intelligence
        </button>
      </div>

      {activeTab === "forecast" ? (
        <PersonalNetWorthDashboard />
      ) : (
        <div className="space-y-8">
          <header className="glass-card flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <div>
              <p className="badge-inr w-fit">AI Insights · INR</p>
              <h1 className="mt-3 font-display text-3xl font-bold text-white">Portfolio Intelligence</h1>
              <p className="mt-2 max-w-lg text-slate-400">
                Run analysis on your saved ₹ portfolio. Projections and signals use Indian Rupee values throughout.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/portfolio" className="btn-secondary">
                Edit Portfolio (₹ / kg)
              </Link>
              <button type="button" onClick={() => void handleAnalyze()} disabled={loading} className="btn-primary">
                {loading ? "Analyzing..." : "Analyze Portfolio"}
              </button>
            </div>
          </header>

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>
          )}

          {!data && !loading && (
            <section className="glass-card flex flex-col items-center py-20 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-500/10 text-4xl ring-1 ring-emerald-500/30">
                ✨
              </div>
              <p className="mt-6 text-xl font-semibold text-white">No analysis yet</p>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                Update holdings in Rupees and metal weights in kg, save, then run Analyze.
              </p>
            </section>
          )}

          {data && (
            <>
              <SummaryCards summary={data.summary} />
              <section className="glass-card border-l-4 border-l-emerald-500/50 p-6">
                <h2 className="text-lg font-bold text-white">Rebalance insight</h2>
                <p className="mt-2 leading-relaxed text-slate-300">{data.summary.rebalance_suggestion}</p>
                <p className="mt-3 text-xs text-slate-500">
                  Snapshot {data.snapshot_date} · {recommendationCount} assets · {data.recommendation_generated_at}
                </p>
              </section>
              <ChartsPanel recommendations={data.recommendations} />
              <RecommendationTable recommendations={data.recommendations} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
