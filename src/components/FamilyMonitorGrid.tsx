import { Layers } from 'lucide-react';
import { formatEur, formatPerc } from '../utils/formatters';

export interface FamilyTotals {
  wallpaint: number; facade: number; lacquers: number; light_protective: number;
  lic: number; etics: number; extra_budget: number; pipeline_attiva: number;
}

const ITEMS: { key: keyof FamilyTotals; label: string; card: string; bar: string }[] = [
  { key: 'wallpaint', label: 'Wallpaint', card: 'from-blue-50/80 to-sky-50 border-blue-200 border-t-blue-500', bar: 'from-blue-500 to-sky-500' },
  { key: 'facade', label: 'Facade', card: 'from-indigo-50/80 to-violet-50 border-indigo-200 border-t-indigo-500', bar: 'from-indigo-500 to-violet-500' },
  { key: 'lacquers', label: 'Lacquers', card: 'from-purple-50/80 to-fuchsia-50 border-purple-200 border-t-purple-500', bar: 'from-purple-500 to-fuchsia-500' },
  { key: 'light_protective', label: 'Light Protective Coatings', card: 'from-cyan-50/80 to-teal-50 border-cyan-200 border-t-cyan-600', bar: 'from-cyan-500 to-teal-500' },
  { key: 'lic', label: 'LIC', card: 'from-teal-50/80 to-emerald-50 border-teal-200 border-t-teal-600', bar: 'from-teal-500 to-emerald-500' },
  { key: 'etics', label: 'ETICS', card: 'from-amber-50/80 to-orange-50 border-amber-200 border-t-amber-500', bar: 'from-amber-500 to-orange-500' },
  { key: 'extra_budget', label: 'Extra Budget', card: 'from-rose-50/80 to-pink-50 border-rose-200 border-t-rose-500', bar: 'from-rose-500 to-pink-500' },
  { key: 'pipeline_attiva', label: 'Pipeline Attiva', card: 'from-emerald-50/80 to-lime-50 border-emerald-200 border-t-emerald-600', bar: 'from-emerald-500 to-lime-600' },
];

export function FamilyMonitorGrid({ title = 'OBIETTIVI PERSONALI', families, pyFamilies }: { title?: string; families: FamilyTotals; pyFamilies: FamilyTotals }) {
  return (
    <div className="bg-white/90 backdrop-blur-sm p-5 rounded-2xl shadow-md border border-indigo-100 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <span className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700"><Layers className="w-4 h-4" /></span>
        <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">{title} (vs Anno Precedente)</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {ITEMS.map(it => {
          const curr = families[it.key], py = pyFamilies[it.key];
          const diffPerc = py > 0 ? ((curr - py) / py) * 100 : 0;
          const missPerc = py > 0 && curr < py ? ((py - curr) / py) * 100 : 0;
          const barW = py > 0 ? Math.min(100, Math.max(0, (curr / py) * 100)) : (curr > 0 ? 100 : 0);
          return (
            <div key={it.key} className={`p-3.5 rounded-xl bg-gradient-to-br border border-t-4 shadow-sm hover:shadow-md transition-all ${it.card}`}>
              <div className="flex justify-between items-center gap-1">
                <p className="text-xs font-bold text-slate-700 truncate">{it.label}</p>
                {py > 0 && <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${diffPerc >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{formatPerc(diffPerc)}</span>}
              </div>
              <p className="text-lg font-extrabold text-slate-900 mt-1">{formatEur(curr)}</p>
              <div className="w-full bg-white/80 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className={`bg-gradient-to-r ${it.bar} h-full rounded-full transition-all duration-500`} style={{ width: `${barW}%` }} />
              </div>
              <p className="text-[11px] text-slate-600 font-medium mt-1.5">PY: <strong>{formatEur(py)}</strong> {missPerc > 0 ? `• Manca ${missPerc.toFixed(1)}%` : py > 0 ? '• Raggiunto' : ''}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
