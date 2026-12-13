import { Search, Users } from 'lucide-react';
import { formatEur, formatGap } from '../utils/formatters';
import { QStatus } from './QuarterStatusBar';

export interface SummaryRow {
  key: string; label: string; subLabel?: string; monthRev: number;
  ytd: number; pyYtd: number; targetQ: number; openOrder: number; picking: number; premioQ: number; premioYear: number; qStatus: QStatus;
}

const QBadge = ({ label, ok }: { label: string; ok: boolean | null }) => (
  <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold shadow-xs ${ok === null ? 'bg-slate-100 text-slate-400' : ok ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white' : 'bg-gradient-to-r from-rose-500 to-red-600 text-white'}`}>{label}</span>
);

export function DrilldownTable({ title, rows, onSelect, selectedKey, search, onSearch }: {
  title: string; rows: SummaryRow[]; onSelect?: (key: string) => void; selectedKey?: string; search: string; onSearch: (v: string) => void;
}) {
  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-md border border-indigo-100/80 overflow-hidden mb-6">
      <div className="p-4 bg-gradient-to-r from-slate-50 via-indigo-50/50 to-blue-50/50 border-b border-indigo-100 flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/25"><Users className="w-4 h-4" /></span>
          <span className="font-extrabold text-slate-800 tracking-tight">{title}</span>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" placeholder="Cerca..." value={search} onChange={e => onSearch(e.target.value)} className="bg-white border border-slate-200 focus:border-indigo-400 focus:outline-none rounded-xl pl-9 pr-3 py-1.5 text-sm w-full shadow-xs" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="bg-slate-100/80 text-slate-600 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th className="p-3.5">Nome</th><th className="p-3.5">Trimestri</th><th className="p-3.5 text-right">Fatt. Mese</th>
              <th className="p-3.5 text-right">TO YTD</th><th className="p-3.5 text-right">Target Q</th><th className="p-3.5">Distanza Target Q</th><th className="p-3.5">Extra Premio Q</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r, idx) => {
              const gQ = formatGap(r.ytd, r.targetQ); const gP = formatGap(r.ytd, r.premioQ);
              const barW = r.targetQ > 0 ? Math.min(100, Math.max(0, (r.ytd / r.targetQ) * 100)) : 0;
              return (
                <tr key={`${r.key}-${idx}`} onClick={() => onSelect?.(r.key)} className={`cursor-pointer transition-colors ${selectedKey === r.key ? 'bg-indigo-100/80 font-semibold' : 'hover:bg-indigo-50/50'}`}>
                  <td className="p-3.5 font-semibold text-slate-800">{r.label || r.subLabel} {r.label && r.subLabel && <span className="text-xs font-normal text-slate-400 ml-1">{r.subLabel}</span>}</td>
                  <td className="p-3.5 flex gap-1"><QBadge label="Q1" ok={r.qStatus.q1} /><QBadge label="Q2" ok={r.qStatus.q2} /><QBadge label="Q3" ok={r.qStatus.q3} /><QBadge label="Q4" ok={r.qStatus.q4} /></td>
                  <td className="p-3.5 text-right font-medium text-slate-700">{formatEur(r.monthRev)}</td>
                  <td className="p-3.5 text-right"><span className="font-extrabold text-indigo-950">{formatEur(r.ytd)}</span><div className="w-20 ml-auto bg-slate-100 h-1 rounded-full mt-1 overflow-hidden"><div className="bg-indigo-500 h-full rounded-full" style={{ width: `${barW}%` }} /></div></td>
                  <td className="p-3.5 text-right font-medium text-slate-600">{formatEur(r.targetQ)}</td>
                  <td className="p-3.5"><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${gQ.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>{gQ.text}</span></td>
                  <td className="p-3.5"><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${gP.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}`}>{gP.text}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}


