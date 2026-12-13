import { formatEur, formatPerc } from '../utils/formatters';

export interface FamilyTotals {
  wallpaint: number; facade: number; lacquers: number; light_protective: number;
  lic: number; etics: number; extra_budget: number; pipeline_attiva: number;
}

const ITEMS: { key: keyof FamilyTotals; label: string; color: string }[] = [
  { key: 'wallpaint', label: 'Wallpaint', color: 'border-l-blue-500' },
  { key: 'facade', label: 'Facade', color: 'border-l-indigo-500' },
  { key: 'lacquers', label: 'Lacquers', color: 'border-l-purple-500' },
  { key: 'light_protective', label: 'Light Protective Coatings', color: 'border-l-cyan-600' },
  { key: 'lic', label: 'LIC', color: 'border-l-teal-600' },
  { key: 'etics', label: 'ETICS', color: 'border-l-amber-500' },
  { key: 'extra_budget', label: 'Extra Budget', color: 'border-l-rose-500' },
  { key: 'pipeline_attiva', label: 'Pipeline Attiva', color: 'border-l-emerald-600' },
];

export function FamilyMonitorGrid({ families, pyFamilies }: { families: FamilyTotals; pyFamilies: FamilyTotals }) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border mb-6">
      <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Monitoraggio Famiglie & Extra (vs Anno Precedente)</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {ITEMS.map(it => {
          const curr = families[it.key], py = pyFamilies[it.key];
          const diffPerc = py > 0 ? ((curr - py) / py) * 100 : 0;
          const missPerc = py > 0 && curr < py ? ((py - curr) / py) * 100 : 0;
          return (
            <div key={it.key} className={`p-3 rounded-lg bg-slate-50 border border-l-4 ${it.color}`}>
              <div className="flex justify-between items-center">
                <p className="text-xs font-semibold text-slate-600 truncate">{it.label}</p>
                {py > 0 && <span className={`text-[11px] font-bold ${diffPerc >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatPerc(diffPerc)}</span>}
              </div>
              <p className="text-base font-bold text-slate-800 mt-1">{formatEur(curr)}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">PY: {formatEur(py)} {missPerc > 0 ? `• Manca ${missPerc.toFixed(1)}%` : py > 0 ? '• Raggiunto' : ''}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
