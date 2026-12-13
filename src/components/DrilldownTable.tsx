import { Search, Users } from 'lucide-react';
import { formatEur, formatGap, formatPerc } from '../utils/formatters';
import { QStatus } from './QuarterStatusBar';

export interface SummaryRow {
  key: string; label: string; subLabel?: string; monthRev: number; pyMonthRev: number; targetMonth: number;
  ytd: number; pyYtd: number; targetQ: number; openOrder: number; picking: number; premioQ: number; premioYear: number; qStatus: QStatus;
}

const QBadge = ({ label, ok }: { label: string; ok: boolean | null }) => (
  <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${ok === null ? 'bg-slate-100 text-slate-400' : ok ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white' : 'bg-gradient-to-r from-rose-500 to-red-600 text-white'}`}>{label}</span>
);

const PyBadge = ({ curr, py }: { curr: number; py: number }) => {
  if (py <= 0) return null;
  const p = ((curr - py) / py) * 100;
  return <span className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-full ${p >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{formatPerc(p)} vs PY</span>;
};

export function DrilldownTable({ title, rows, onSelect, selectedKey, search, onSearch }: {
  title: string; rows: SummaryRow[]; onSelect?: (key: string) => void; selectedKey?: string; search: string; onSearch: (v: string) => void;
}) {
  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-md border border-indigo-100/80 overflow-hidden mb-6">
      <div className="p-3.5 sm:p-4 bg-gradient-to-r from-slate-50 via-indigo-50/50 to-blue-50/50 border-b border-indigo-100 flex flex-wrap justify-between items-center gap-2.5">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm"><Users className="w-4 h-4" /></span>
          <span className="font-extrabold text-slate-800 text-sm sm:text-base tracking-tight">{title}</span>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" placeholder="Cerca..." value={search} onChange={e => onSearch(e.target.value)} className="bg-white border border-slate-200 focus:border-indigo-400 focus:outline-none rounded-xl pl-9 pr-3 py-2 sm:py-1.5 text-sm w-full" />
        </div>
      </div>
      <div className="md:hidden divide-y divide-indigo-100/80">
        {rows.map((r, idx) => {
          const gQ = formatGap(r.ytd, r.targetQ);
          const barW = r.targetQ > 0 ? Math.min(100, Math.max(0, (r.ytd / r.targetQ) * 100)) : 0;
          return (
            <div key={`m-${r.key}-${idx}`} onClick={() => onSelect?.(r.key)} className={`p-3.5 transition-colors active:bg-indigo-100 ${selectedKey === r.key ? 'bg-indigo-50/90 border-l-4 border-l-indigo-600' : 'bg-white'}`}>
              <div className="flex justify-between items-start gap-2 mb-2">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-sm truncate">{r.label || r.subLabel}</p>
                  {r.label && r.subLabel && <p className="text-[11px] text-slate-400">{r.subLabel}</p>}
                </div>
                <div className="flex gap-1 shrink-0"><QBadge label="Q1" ok={r.qStatus.q1} /><QBadge label="Q2" ok={r.qStatus.q2} /><QBadge label="Q3" ok={r.qStatus.q3} /><QBadge label="Q4" ok={r.qStatus.q4} /></div>
              </div>
              <div className="grid grid-cols-2 gap-2 bg-slate-50/90 p-2.5 rounded-xl text-xs mb-2">
                <div><p className="text-[10px] text-slate-400 uppercase font-semibold">Fatt. Mese</p><p className="font-bold text-slate-800">{formatEur(r.monthRev)}</p><PyBadge curr={r.monthRev} py={r.pyMonthRev} /></div>
                <div className="text-right"><p className="text-[10px] text-slate-400 uppercase font-semibold">Obiettivo Mese</p><p className="font-bold text-indigo-700">{formatEur(r.targetMonth)}</p></div>
                <div><p className="text-[10px] text-slate-400 uppercase font-semibold">TO YTD</p><p className="font-extrabold text-indigo-900">{formatEur(r.ytd)}</p></div>
                <div className="text-right"><p className="text-[10px] text-slate-400 uppercase font-semibold">Target Q</p><p className="font-bold text-slate-700">{formatEur(r.targetQ)}</p><PyBadge curr={r.targetQ} py={r.pyYtd} /></div>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full mb-2 overflow-hidden"><div className="bg-gradient-to-r from-indigo-500 to-violet-500 h-full rounded-full" style={{ width: `${barW}%` }} /></div>
              <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${gQ.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>Target: {gQ.text}</span>
            </div>
          );
        })}
      </div>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-xs lg:text-sm text-left">
          <thead className="bg-slate-100/80 text-slate-600 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th className="p-2.5 lg:p-3">Nome</th><th className="p-2.5 lg:p-3">Trimestri</th><th className="p-2.5 lg:p-3 text-right">Fatt. Mese</th>
              <th className="p-2.5 lg:p-3 text-right">Ob. Mese</th><th className="p-2.5 lg:p-3 text-right">TO YTD</th><th className="p-2.5 lg:p-3 text-right">Target Q</th><th className="p-2.5 lg:p-3 text-right">Distanza Target Q</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r, idx) => {
              const gQ = formatGap(r.ytd, r.targetQ);
              const barW = r.targetQ > 0 ? Math.min(100, Math.max(0, (r.ytd / r.targetQ) * 100)) : 0;
              return (
                <tr key={`${r.key}-${idx}`} onClick={() => onSelect?.(r.key)} className={`cursor-pointer transition-colors ${selectedKey === r.key ? 'bg-indigo-100/80 font-semibold' : 'hover:bg-indigo-50/50'}`}>
                  <td className="p-2.5 lg:p-3 font-semibold text-slate-800 max-w-[230px] truncate">{r.label || r.subLabel} {r.label && r.subLabel && <span className="text-[11px] font-normal text-slate-400">{r.subLabel}</span>}</td>
                  <td className="p-2.5 lg:p-3 whitespace-nowrap"><div className="flex gap-1"><QBadge label="Q1" ok={r.qStatus.q1} /><QBadge label="Q2" ok={r.qStatus.q2} /><QBadge label="Q3" ok={r.qStatus.q3} /><QBadge label="Q4" ok={r.qStatus.q4} /></div></td>
                  <td className="p-2.5 lg:p-3 text-right whitespace-nowrap"><div className="font-semibold text-slate-800">{formatEur(r.monthRev)}</div><PyBadge curr={r.monthRev} py={r.pyMonthRev} /></td>
                  <td className="p-2.5 lg:p-3 text-right whitespace-nowrap font-bold text-indigo-700">{formatEur(r.targetMonth)}</td>
                  <td className="p-2.5 lg:p-3 text-right whitespace-nowrap"><span className="font-extrabold text-indigo-950">{formatEur(r.ytd)}</span><div className="w-16 ml-auto bg-slate-100 h-1 rounded-full mt-1 overflow-hidden"><div className="bg-indigo-500 h-full rounded-full" style={{ width: `${barW}%` }} /></div></td>
                  <td className="p-2.5 lg:p-3 text-right whitespace-nowrap"><div className="font-semibold text-slate-700">{formatEur(r.targetQ)}</div><PyBadge curr={r.targetQ} py={r.pyYtd} /></td>
                  <td className="p-2.5 lg:p-3 text-right whitespace-nowrap"><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${gQ.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>{gQ.text}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
