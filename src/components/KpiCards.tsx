import { formatEur, formatGap } from '../utils/formatters';

interface Props {
  monthRev: number; monthTarget: number; ytd: number; targetQ: number; premioQ: number; premioYear: number;
}

export function KpiCards({ monthRev, monthTarget, ytd, targetQ, premioQ, premioYear }: Props) {
  const gapM = formatGap(monthRev, monthTarget);
  const gapQ = formatGap(ytd, targetQ);
  const gapPq = formatGap(ytd, premioQ);
  const percQ = targetQ > 0 ? ((ytd / targetQ) * 100).toFixed(1) : '0.0';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-l-blue-600 border">
        <p className="text-xs font-semibold text-slate-500 uppercase">1. Da Fatturare Questo Mese</p>
        <p className={`text-xl font-bold mt-1 ${gapM.ok ? 'text-emerald-600' : 'text-red-600'}`}>{gapM.text}</p>
        <p className="text-xs text-slate-500 mt-1">Già fatturato nel mese: {formatEur(monthRev)}</p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-l-slate-700 border">
        <p className="text-xs font-semibold text-slate-500 uppercase">2. Target di Questo Mese</p>
        <p className="text-xl font-bold mt-1 text-slate-800">{formatEur(monthTarget)}</p>
        <p className="text-xs text-slate-500 mt-1">Avanzamento mese: {monthTarget > 0 ? `${((monthRev / monthTarget) * 100).toFixed(1)}%` : '0%'}</p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-l-amber-500 border">
        <p className="text-xs font-semibold text-slate-500 uppercase">3. Target Trimestrale ({percQ}%)</p>
        <p className={`text-xl font-bold mt-1 ${gapQ.ok ? 'text-emerald-600' : 'text-amber-600'}`}>{gapQ.text}</p>
        <p className="text-xs text-slate-500 mt-1">YTD {formatEur(ytd)} / Target {formatEur(targetQ)}</p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-l-emerald-600 border">
        <p className="text-xs font-semibold text-slate-500 uppercase">4. Extra Premio Trimestre</p>
        <p className={`text-xl font-bold mt-1 ${gapPq.ok ? 'text-emerald-600' : 'text-slate-800'}`}>{gapPq.text}</p>
        <p className="text-xs text-slate-500 mt-1">Soglia Q: {formatEur(premioQ)} | Anno: {formatEur(premioYear)}</p>
      </div>
    </div>
  );
}
