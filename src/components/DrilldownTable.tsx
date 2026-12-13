import { formatEur, formatGap } from '../utils/formatters';

export interface SummaryRow {
  key: string; label: string; subLabel?: string; monthRev: number; monthTarget: number;
  ytd: number; pyYtd: number; targetQ: number; openOrder: number; picking: number; premioQ: number; premioYear: number;
}

export function DrilldownTable({ title, rows, onSelect, selectedKey, search, onSearch }: {
  title: string; rows: SummaryRow[]; onSelect?: (key: string) => void;
  selectedKey?: string; search: string; onSearch: (v: string) => void;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border overflow-x-auto mb-6">
      <div className="p-4 border-b flex flex-wrap justify-between items-center gap-2">
        <span className="font-bold text-slate-800">{title}</span>
        <input type="text" placeholder="Cerca..." value={search} onChange={e => onSearch(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm w-full sm:w-64" />
      </div>
      <table className="w-full text-sm text-left whitespace-nowrap">
        <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
          <tr>
            <th className="p-3">Nome</th><th className="p-3 text-right">Target Mese</th><th className="p-3">Da Fatturare Mese</th>
            <th className="p-3 text-right">TO YTD</th><th className="p-3">Target Trimestrale</th><th className="p-3">Extra Premio Q</th><th className="p-3 text-right">Open+ZT</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r, idx) => {
            const gM = formatGap(r.monthRev, r.monthTarget); const gQ = formatGap(r.ytd, r.targetQ); const gP = formatGap(r.ytd, r.premioQ);
            return (
              <tr key={`${r.key}-${idx}`} onClick={() => onSelect?.(r.key)} className={`cursor-pointer ${selectedKey === r.key ? 'bg-blue-100 font-semibold' : 'hover:bg-blue-50'}`}>
                <td className="p-3 font-medium">{r.label || r.subLabel} {r.label && r.subLabel && <span className="text-xs text-slate-400">{r.subLabel}</span>}</td>
                <td className="p-3 text-right">{formatEur(r.monthTarget)}</td>
                <td className={`p-3 font-semibold ${gM.ok ? 'text-emerald-600' : 'text-red-600'}`}>{gM.text}</td>
                <td className="p-3 text-right font-semibold">{formatEur(r.ytd)}</td>
                <td className={`p-3 font-semibold ${gQ.ok ? 'text-emerald-600' : 'text-amber-600'}`}>{gQ.text}</td>
                <td className={`p-3 font-medium ${gP.ok ? 'text-emerald-600' : 'text-slate-600'}`}>{gP.text}</td>
                <td className="p-3 text-right text-slate-600">{formatEur(r.openOrder)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
