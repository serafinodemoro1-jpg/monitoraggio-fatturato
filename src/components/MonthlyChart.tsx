import { formatEur, MONTHS } from '../utils/formatters';

export interface ChartPoint { month: number; ytd: number; py: number; }

export function MonthlyChart({ data }: { data: ChartPoint[] }) {
  const maxVal = Math.max(...data.flatMap(d => [d.ytd, d.py]), 1);

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border mb-6">
      <h3 className="text-sm font-bold text-slate-800 mb-4">Andamento Progressivo YTD vs PY</h3>
      <div className="grid grid-cols-6 md:grid-cols-12 gap-2 items-end h-44 pt-6">
        {data.map(d => (
          <div key={d.month} className="flex flex-col items-center h-full justify-end">
            <div className="flex items-end gap-1 w-full justify-center h-32">
              <div title={`YTD: ${formatEur(d.ytd)}`} style={{ height: `${(d.ytd / maxVal) * 100}%` }}
                className="w-2.5 bg-blue-600 rounded-t transition-all" />
              <div title={`PY: ${formatEur(d.py)}`} style={{ height: `${(d.py / maxVal) * 100}%` }}
                className="w-2.5 bg-slate-300 rounded-t transition-all" />
            </div>
            <span className="text-[11px] text-slate-600 mt-1">{MONTHS[d.month - 1].slice(0, 3)}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-4 text-xs text-slate-500 mt-3 justify-end">
        <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 bg-blue-600 inline-block rounded-sm" /> Anno Corrente</span>
        <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 bg-slate-300 inline-block rounded-sm" /> Anno Precedente (PY)</span>
      </div>
    </div>
  );
}
