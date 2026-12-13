import { formatEur, formatGap } from '../utils/formatters';

export interface SummaryRow {
  key: string; label: string; subLabel?: string;
  monthRev: number; monthTarget: number; ytd: number; pyYtd: number; targetQ: number;
}

export function DrilldownTable({ title, rows, onSelect, selectedKey, search, onSearch }: {
  title: string; rows: SummaryRow[]; onSelect?: (key: string) => void;
  selectedKey?: string; search: string; onSearch: (v: string) => void;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border overflow-x-auto mb-6">
      <div className="p-4 border-b flex flex-wrap justify-between items-center gap-2">
        <span className="font-bold text-slate-800">{title}</span>
        <input type="text" placeholder="Cerca..." value={search} onChange={e => onSearch(e.target.value)}
          className="border rounded-lg px-3 py-1.5 text-sm w-full sm:w-64" />
      </div>
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
          <tr>
            <th className="p-3">Nome</th><th className="p-3 text-right">TO YTD</th>
            <th className="p-3 text-right">Target Q (Prog.)</th><th className="p-3">Distanza Target Q</th>
            <th className="p-3 text-right">PY YTD</th><th className="p-3 text-right">TO Month</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map(r => {
            const gQ = formatGap(r.ytd, r.targetQ);
            const active = selectedKey === r.key;
            return (
              <tr key={r.key} onClick={() => onSelect?.(r.key)}
                className={`cursor-pointer ${active ? 'bg-blue-100 font-semibold' : 'hover:bg-blue-50'}`}>
                <td className="p-3 font-medium">{r.label} <span className="text-xs text-slate-400">{r.subLabel}</span></td>
                <td className="p-3 text-right font-semibold">{formatEur(r.ytd)}</td>
                <td className="p-3 text-right">{formatEur(r.targetQ)}</td>
                <td className={`p-3 font-semibold ${gQ.ok ? 'text-emerald-600' : 'text-red-600'}`}>{gQ.text}</td>
                <td className="p-3 text-right text-slate-500">{formatEur(r.pyYtd)}</td>
                <td className="p-3 text-right text-slate-600">{formatEur(r.monthRev)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
