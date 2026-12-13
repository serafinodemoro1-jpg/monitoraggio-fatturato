import { formatEur, formatPerc, formatGap } from '../utils/formatters';

interface Props {
  ytd: number; pyYtd: number; targetQ: number; targetYear: number;
}

export function KpiCards({ ytd, pyYtd, targetQ, targetYear }: Props) {
  const pyDiff = ytd - pyYtd;
  const pyPerc = pyYtd > 0 ? (pyDiff / pyYtd) * 100 : 0;
  const gapQ = formatGap(ytd, targetQ);
  const gapY = formatGap(ytd, targetYear);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <p className="text-xs text-slate-500 uppercase">Fatturato YTD vs PY</p>
        <p className="text-2xl font-bold mt-1">{formatEur(ytd)}</p>
        <p className={`text-xs mt-1 font-medium ${pyDiff >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
          PY: {formatEur(pyYtd)} ({formatPerc(pyPerc)})
        </p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <p className="text-xs text-slate-500 uppercase">Target Quarter (Cumulato)</p>
        <p className="text-2xl font-bold mt-1">{formatEur(targetQ)}</p>
        <p className={`text-xs mt-1 font-semibold ${gapQ.ok ? 'text-emerald-600' : 'text-amber-600'}`}>
          {gapQ.text}
        </p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <p className="text-xs text-slate-500 uppercase">Obiettivo Annuo</p>
        <p className="text-2xl font-bold mt-1">{formatEur(targetYear)}</p>
        <p className={`text-xs mt-1 font-semibold ${gapY.ok ? 'text-emerald-600' : 'text-slate-600'}`}>
          {gapY.text}
        </p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <p className="text-xs text-slate-500 uppercase">Avanzamento Target Q</p>
        <p className="text-2xl font-bold mt-1">
          {targetQ > 0 ? `${((ytd / targetQ) * 100).toFixed(1)}%` : '0%'}
        </p>
        <p className="text-xs text-slate-500 mt-1">Progressivo al mese selezionato</p>
      </div>
    </div>
  );
}
