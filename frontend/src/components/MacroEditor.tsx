import { MacroContext } from "../lib/types";

interface MacroEditorProps {
  macro: MacroContext;
  onChange: (macro: MacroContext) => void;
}

export default function MacroEditor({ macro, onChange }: MacroEditorProps) {
  const fields: { key: keyof MacroContext; label: string; step: number; max: number }[] = [
    { key: "inflation_rate", label: "Inflation Rate", step: 0.001, max: 1 },
    { key: "market_volatility_index", label: "Market Volatility Index", step: 1, max: 100 },
    { key: "interest_rate", label: "Interest Rate", step: 0.001, max: 1 },
  ];

  return (
    <section className="glass-card p-6">
      <h2 className="text-lg font-semibold text-white">Macro Economic Context</h2>
      <p className="mt-1 text-sm text-slate-400">Used by the AI engine for metals hedging and allocation signals.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {fields.map(({ key, label, step, max }) => (
          <label key={key} className="block">
            <span className="label-field">{label}</span>
            <input
              type="number"
              step={step}
              min={0}
              max={max}
              className="input-field"
              value={macro[key]}
              onChange={(e) => onChange({ ...macro, [key]: Number(e.target.value) })}
            />
          </label>
        ))}
      </div>
    </section>
  );
}
