import { useCallback, useEffect, useState } from "react";
import AssetEditor from "../components/AssetEditor";
import MacroEditor from "../components/MacroEditor";
import { fetchPortfolio, updatePortfolio } from "../lib/api";
import { ASSET_CLASS_LABELS, createDefaultAsset } from "../lib/assetDefaults";
import { DEFAULT_CURRENCY, formatINR } from "../lib/format";
import { AssetClass, MacroContext, PortfolioAsset } from "../lib/types";

/** Normalize legacy snapshots (USD / weight_oz) to INR / weight_kg. */
function normalizeAssets(raw: PortfolioAsset[]): PortfolioAsset[] {
  return raw.map((asset) => {
    const a = { ...asset, currency: DEFAULT_CURRENCY } as PortfolioAsset & {
      weight_oz?: number;
      weight_kg?: number;
    };
    if (a.asset_class === "precious_metal") {
      if (a.weight_kg == null && a.weight_oz != null) {
        a.weight_kg = Math.round(a.weight_oz * 0.0311035 * 1000) / 1000;
      }
      delete a.weight_oz;
    }
    return a as PortfolioAsset;
  });
}

const DEFAULT_MACRO: MacroContext = {
  inflation_rate: 0.03,
  market_volatility_index: 20,
  interest_rate: 0.04,
};

export default function PortfolioPage() {
  const [assets, setAssets] = useState<PortfolioAsset[]>([]);
  const [macro, setMacro] = useState<MacroContext>(DEFAULT_MACRO);
  const [snapshotDate, setSnapshotDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [addClass, setAddClass] = useState<AssetClass>("equity");

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPortfolio();
      setAssets(normalizeAssets(data.assets));
      setMacro(data.macro_context);
      setSnapshotDate(data.snapshot_date);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load portfolio.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPortfolio();
  }, [loadPortfolio]);

  const totalValue = assets.reduce((sum, a) => sum + (a.current_value || 0), 0);

  function handleAddAsset() {
    setAssets((prev) => [...prev, createDefaultAsset(addClass)]);
  }

  function handleUpdateAsset(index: number, asset: PortfolioAsset) {
    setAssets((prev) => prev.map((a, i) => (i === index ? asset : a)));
  }

  function handleRemoveAsset(index: number) {
    setAssets((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    if (assets.length === 0) {
      setError("Add at least one asset before saving.");
      return;
    }
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const normalized = assets.map((a) => ({ ...a, currency: DEFAULT_CURRENCY }));
      const data = await updatePortfolio(normalized, macro);
      setSnapshotDate(data.snapshot_date);
      setSuccess("Portfolio saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save portfolio.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-400">
        Loading portfolio...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-4xl text-white">My Portfolio</h1>
          <p className="mt-2 text-slate-400">
            Add or update holdings across equities, metals, property, vehicles, and cash.
          </p>
          {snapshotDate && (
            <p className="mt-1 text-xs text-slate-500">Last saved: {snapshotDate}</p>
          )}
        </div>
        <div className="glass-card px-5 py-3 text-right">
          <p className="text-xs uppercase text-slate-400">Total value</p>
          <p className="stat-value">{formatINR(totalValue)}</p>
          <p className="text-xs text-slate-500">All amounts in INR (₹)</p>
        </div>
      </header>

      {error && <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-200">{error}</p>}
      {success && (
        <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">
          {success}
        </p>
      )}

      <MacroEditor macro={macro} onChange={setMacro} />

      <section className="glass-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-white">Assets ({assets.length})</h2>
          <div className="flex flex-wrap gap-2">
            <select
              className="input-field w-auto min-w-[140px]"
              value={addClass}
              onChange={(e) => setAddClass(e.target.value as AssetClass)}
            >
              {(Object.keys(ASSET_CLASS_LABELS) as AssetClass[]).map((c) => (
                <option key={c} value={c}>
                  {ASSET_CLASS_LABELS[c]}
                </option>
              ))}
            </select>
            <button type="button" onClick={handleAddAsset} className="btn-secondary">
              + Add Asset
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {assets.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-600 py-12 text-center text-slate-500">
              No assets yet. Add your first holding above.
            </p>
          ) : (
            assets.map((asset, index) => (
              <AssetEditor
                key={asset.asset_id}
                asset={asset}
                onChange={(updated) => handleUpdateAsset(index, updated)}
                onRemove={() => handleRemoveAsset(index)}
              />
            ))
          )}
        </div>
      </section>

      <div className="flex justify-end gap-3 pb-8">
        <button type="button" onClick={() => void loadPortfolio()} className="btn-secondary" disabled={saving}>
          Reset
        </button>
        <button type="button" onClick={() => void handleSave()} className="btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save Portfolio"}
        </button>
      </div>
    </div>
  );
}
