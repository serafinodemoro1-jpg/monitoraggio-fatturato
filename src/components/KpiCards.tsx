import { formatEur, formatPerc, formatGap } from '../utils/formatters';

interface Props {
  monthRev: number; ytd: number; pyYtd: number; targetQ: number;
}

export function KpiCards({ monthRev, ytd, pyYtd, targetQ }: Props) {
  const pyDiff = ytd - pyYtd;
  const pyPerc = pyYtd > 0 ? (pyDiff / pyYtd) * 100 : 0;
  const gapQ = formatGap(ytd, targetQ);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <p className="text-xs text-slate-500 uppercase">Distanza Target Trimestre (YTD)</p>
        <p className={`text-xl font-bold mt-1 ${gapQ.ok ? 'text-emerald-600' : 'text-red-600'}`}>{gapQ.text}</p>
        <p className="text-xs text-slate-500 mt-1">YTD: {formatEur(ytd)} / Target Q: {formatEur(targetQ)}</p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <p className="text-xs text-slate-500 uppercase">Fatturato YTD vs PY</p>
        <p className="text-xl font-bold mt-1">{formatEur(ytd)}</p>
        <p className={`text-xs mt-1 font-medium ${pyDiff >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
          PY: {formatEur(pyYtd)} ({formatPerc(pyPerc)})
        </p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <p className="text-xs text-slate-500 uppercase">Avanzamento Trimestre</p>
        <p className="text-xl font-bold mt-1">
          {targetQ > 0 ? `${((ytd / targetQ) * 100).toFixed(1)}%` : '0%'}
        </p>
        <p className="text-xs text-slate-500 mt-1">Progressivo al mese selezionato</p>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <p className="text-xs text-slate-500 uppercase">Fatturato Mese (TO Month)</p>
        <p className="text-xl font-bold mt-1">{formatEur(monthRev)}</p>
        <p className="text-xs text-slate-500 mt-1">Valore del singolo mese selezionato</p>
      </div>
    </div>
  );
}
