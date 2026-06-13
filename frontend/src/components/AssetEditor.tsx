import { ASSET_CLASS_LABELS, createDefaultAsset } from "../lib/assetDefaults";
import { DEFAULT_CURRENCY } from "../lib/format";
import { AssetClass, PortfolioAsset } from "../lib/types";

interface AssetEditorProps {
  asset: PortfolioAsset;
  onChange: (asset: PortfolioAsset) => void;
  onRemove: () => void;
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  step,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
  step?: string;
}) {
  return (
    <label className="block">
      <span className="label-field">{label}</span>
      <input
        type={type}
        step={step}
        className="input-field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export default function AssetEditor({ asset, onChange, onRemove }: AssetEditorProps) {
  const set = (key: string, value: string | number) => {
    onChange({ ...asset, [key]: value } as PortfolioAsset);
  };

  const setNum = (key: string, raw: string) => {
    set(key, Number(raw));
  };

  const setClass = (assetClass: AssetClass) => {
    const fresh = createDefaultAsset(assetClass);
    onChange({
      ...fresh,
      asset_id: asset.asset_id,
      name: asset.name,
      currency: DEFAULT_CURRENCY,
    });
  };

  return (
    <article className="glass-card space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-indigo-300">{ASSET_CLASS_LABELS[asset.asset_class]}</p>
          <p className="font-mono text-xs text-slate-500">{asset.asset_id}</p>
        </div>
        <button type="button" onClick={onRemove} className="text-sm text-rose-400 hover:text-rose-300">
          Remove
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block sm:col-span-2">
          <span className="label-field">Asset Class</span>
          <select
            className="input-field"
            value={asset.asset_class}
            onChange={(e) => setClass(e.target.value as AssetClass)}
          >
            {(Object.keys(ASSET_CLASS_LABELS) as AssetClass[]).map((c) => (
              <option key={c} value={c}>
                {ASSET_CLASS_LABELS[c]}
              </option>
            ))}
          </select>
        </label>
        <Field label="Name" value={asset.name} onChange={(v) => set("name", v)} />
        <Field
          label="Current Value (₹)"
          type="number"
          step="1"
          value={asset.current_value}
          onChange={(v) => setNum("current_value", v)}
        />
        <div className="flex items-end">
          <span className="badge-inr">INR · ₹</span>
        </div>
      </div>

      {asset.asset_class === "equity" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Ticker" value={asset.ticker} onChange={(v) => set("ticker", v)} />
          <Field label="Quantity" type="number" value={asset.quantity} onChange={(v) => setNum("quantity", v)} />
          <Field
            label="Volatility"
            type="number"
            step="0.01"
            value={asset.annualized_volatility}
            onChange={(v) => setNum("annualized_volatility", v)}
          />
          <Field
            label="Expected Return"
            type="number"
            step="0.01"
            value={asset.expected_annual_return}
            onChange={(v) => setNum("expected_annual_return", v)}
          />
        </div>
      )}

      {asset.asset_class === "crypto" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Symbol" value={asset.symbol} onChange={(v) => set("symbol", v)} />
          <Field label="Quantity" type="number" value={asset.quantity} onChange={(v) => setNum("quantity", v)} />
          <Field
            label="Volatility"
            type="number"
            step="0.01"
            value={asset.annualized_volatility}
            onChange={(v) => setNum("annualized_volatility", v)}
          />
          <Field
            label="Expected Return"
            type="number"
            step="0.01"
            value={asset.expected_annual_return}
            onChange={(v) => setNum("expected_annual_return", v)}
          />
        </div>
      )}

      {asset.asset_class === "precious_metal" && (
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="label-field">Metal</span>
            <select
              className="input-field"
              value={asset.metal_type}
              onChange={(e) => set("metal_type", e.target.value as "gold" | "silver")}
            >
              <option value="gold">Gold</option>
              <option value="silver">Silver</option>
            </select>
          </label>
          <Field label="Weight (kg)" type="number" step="0.001" value={asset.weight_kg} onChange={(v) => setNum("weight_kg", v)} />
          <Field
            label="Inflation Beta"
            type="number"
            step="0.01"
            value={asset.inflation_beta}
            onChange={(v) => setNum("inflation_beta", v)}
          />
        </div>
      )}

      {asset.asset_class === "real_estate" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Address" value={asset.address_line} onChange={(v) => set("address_line", v)} />
          <Field label="City" value={asset.city} onChange={(v) => set("city", v)} />
          <Field label="Postal Code" value={asset.postal_code} onChange={(v) => set("postal_code", v)} />
          <Field label="Country" value={asset.country_code} onChange={(v) => set("country_code", v)} />
          <Field label="Area (sqft)" type="number" value={asset.area_sqft} onChange={(v) => setNum("area_sqft", v)} />
        </div>
      )}

      {asset.asset_class === "automobile" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Make" value={asset.make} onChange={(v) => set("make", v)} />
          <Field label="Model" value={asset.model} onChange={(v) => set("model", v)} />
          <Field label="Year" type="number" value={asset.model_year} onChange={(v) => setNum("model_year", v)} />
          <Field label="Mileage (km)" type="number" value={asset.mileage_km} onChange={(v) => setNum("mileage_km", v)} />
          <Field
            label="Purchase Value (₹)"
            type="number"
            value={asset.purchase_value}
            onChange={(v) => setNum("purchase_value", v)}
          />
          <Field label="Purchase Date" type="date" value={asset.purchase_date} onChange={(v) => set("purchase_date", v)} />
          <Field
            label="Depreciation Rate"
            type="number"
            step="0.01"
            value={asset.annual_depreciation_rate}
            onChange={(v) => setNum("annual_depreciation_rate", v)}
          />
        </div>
      )}
    </article>
  );
}
