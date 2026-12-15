import { TrendingUp, Target, Flag, CheckCircle2 } from 'lucide-react';
import { formatEur, formatPerc, formatGap } from '../utils/formatters';

interface Props {
  monthRev: number; pyMonthRev: number; targetMonth: number; pyYtd: number; openOrder: number; picking: number; ytd: number; targetQ: number; premioQ: number; premioYear: number;
}

export function KpiCards({ monthRev, pyMonthRev, targetMonth, pyYtd, openOrder, picking, ytd, targetQ }: Props) {
  const gapQ = formatGap(ytd, targetQ);
  const rawPercQ = targetQ > 0 ? (ytd / targetQ) * 100 : 0;
  const barQ = Math.min(100, Math.max(0, rawPercQ));
  const monthVsPy = pyMonthRev > 0 ? ((monthRev - pyMonthRev) / pyMonthRev) * 100 : 0;
  const monthDiffObj = targetMonth > 0 ? ((monthRev - targetMonth) / targetMonth) * 100 : 0;
  const targetVsPy = pyYtd > 0 ? ((targetQ - pyYtd) / pyYtd) * 100 : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-gradient-to-br from-white via-blue-50/40 to-sky-100/50 p-5 rounded-2xl shadow-md hover:shadow-lg transition-all border border-blue-200/70 border-t-4 border-t-blue-600">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-bold text-blue-900/70 uppercase tracking-wide">1. Fatturato Mese vs PY</p>
          <span className="p-2 rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/30"><TrendingUp className="w-4 h-4" /></span>
        </div>
        <div className="flex flex-wrap items-baseline gap-2">
          <p className="text-2xl font-extrabold text-slate-800">{formatEur(monthRev)}</p>
          {pyMonthRev > 0 && <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${monthVsPy >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{formatPerc(monthVsPy)} vs PY</span>}
        </div>
        <p className="text-xs text-slate-500 font-medium mt-1">Obiettivo Mese: <strong className="text-indigo-700">{formatEur(targetMonth)}</strong> {targetMonth > 0 && <span className={`font-bold ${monthDiffObj >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>({formatPerc(monthDiffObj)})</span>} • PY: <strong>{formatEur(pyMonthRev)}</strong></p>
        <div className="mt-2.5 pt-2 border-t border-blue-200/50 flex justify-between text-xs text-slate-600 font-medium">
          <span>Open+ZT: <strong className="text-slate-800">{formatEur(openOrder)}</strong></span>
          <span>Picking: <strong className="text-slate-800">{formatEur(picking)}</strong></span>
        </div>
      </div>
      <div className="bg-gradient-to-br from-white via-indigo-50/40 to-violet-100/50 p-5 rounded-2xl shadow-md hover:shadow-lg transition-all border border-indigo-200/70 border-t-4 border-t-indigo-600">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-bold text-indigo-900/70 uppercase tracking-wide">2. Target Q vs Fatt. Q PY</p>
          <span className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/30"><Target className="w-4 h-4" /></span>
        </div>
        <div className="flex flex-wrap items-baseline gap-2">
          <p className="text-2xl font-extrabold text-slate-800">{formatEur(targetQ)}</p>
          {pyYtd > 0 && <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${targetVsPy >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{formatPerc(targetVsPy)} vs PY</span>}
        </div>
        <p className="text-xs text-slate-500 font-medium mt-1">Fatt. Q PY: <strong className="text-slate-700">{formatEur(pyYtd)}</strong></p>
        <div className="w-full bg-indigo-100 h-2 rounded-full mt-2 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-500 to-violet-600 h-full rounded-full transition-all duration-500" style={{ width: `${barQ}%` }} />
        </div>
        <p className="text-xs text-slate-600 font-medium mt-1.5">YTD attuale: <strong className="text-indigo-700">{formatEur(ytd)}</strong> ({rawPercQ.toFixed(1)}%)</p>
      </div>
      <div className={`bg-gradient-to-br p-5 rounded-2xl shadow-md hover:shadow-lg transition-all border border-t-4 ${gapQ.ok ? 'from-white via-emerald-50/50 to-teal-100/50 border-emerald-200/70 border-t-emerald-500' : 'from-white via-amber-50/50 to-orange-100/50 border-amber-200/70 border-t-amber-500'}`}>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">3. Distanza Target Q</p>
          <span className={`p-2 rounded-xl text-white shadow-sm ${gapQ.ok ? 'bg-emerald-500 shadow-emerald-500/30' : 'bg-amber-500 shadow-amber-500/30'}`}>{gapQ.ok ? <CheckCircle2 className="w-4 h-4" /> : <Flag className="w-4 h-4" />}</span>
        </div>
        <p className={`text-2xl font-extrabold ${gapQ.ok ? 'text-emerald-600' : 'text-amber-600'}`}>{gapQ.text}</p>
        <p className="text-xs text-slate-600 font-medium mt-3 pt-2.5 border-t border-slate-200/60">{gapQ.ok ? 'Obiettivo trimestrale superato!' : 'Da recuperare nel trimestre'}</p>
      </div>
    </div>
  );
}
