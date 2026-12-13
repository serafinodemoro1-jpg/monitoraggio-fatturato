import { formatEur, formatGap } from '../utils/formatters';

export interface FamilyGoalRow {
  family_name: string; actual_ytd: number; target_extra: number;
}

export function FamilyGoalsCard({ items }: { items: FamilyGoalRow[] }) {
  if (!items.length) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
      <h3 className="text-sm font-bold text-slate-800 uppercase mb-3">Obiettivi Extra Famiglie Prodotto</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {items.map(f => {
          const gap = formatGap(f.actual_ytd, f.target_extra);
          const perc = f.target_extra > 0 ? Math.min(100, (f.actual_ytd / f.target_extra) * 100) : 0;
          return (
            <div key={f.family_name} className="border rounded-lg p-3 bg-slate-50">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-slate-800 text-sm">{f.family_name}</span>
                <span className="text-xs font-semibold text-slate-500">{perc.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mb-2">
                <div className={`h-full ${gap.ok ? 'bg-emerald-600' : 'bg-blue-600'}`} style={{ width: `${perc}%` }} />
              </div>
              <p className={`text-sm font-bold ${gap.ok ? 'text-emerald-600' : 'text-red-600'}`}>{gap.text}</p>
              <p className="text-xs text-slate-500 mt-0.5">Fatturato: {formatEur(f.actual_ytd)} / Target: {formatEur(f.target_extra)}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
