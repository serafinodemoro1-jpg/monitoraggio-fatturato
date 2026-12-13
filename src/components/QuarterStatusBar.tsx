export interface QStatus { q1: boolean | null; q2: boolean | null; q3: boolean | null; q4: boolean | null; }

export function QuarterStatusBar({ status }: { status: QStatus }) {
  const quarters: { key: keyof QStatus; label: string; sub: string }[] = [
    { key: 'q1', label: 'Q1 (Mar)', sub: '1° Trimestre' },
    { key: 'q2', label: 'Q2 (Giu)', sub: '2° Trimestre' },
    { key: 'q3', label: 'Q3 (Set)', sub: '3° Trimestre' },
    { key: 'q4', label: 'Q4 (Dic)', sub: '4° Trimestre' },
  ];

  return (
    <div className="grid grid-cols-4 gap-3 mb-6">
      {quarters.map(q => {
        const val = status[q.key];
        const style = val === null
          ? 'bg-slate-100 border-slate-300 text-slate-500'
          : val ? 'bg-emerald-600 border-emerald-700 text-white' : 'bg-red-600 border-red-700 text-white';
        return (
          <div key={q.key} className={`p-3 rounded-xl border text-center shadow-sm ${style}`}>
            <p className="text-sm font-bold">{q.label}</p>
            <p className="text-xs opacity-90">{val === null ? 'N/D' : val ? 'Target Raggiunto' : 'Non Raggiunto'}</p>
          </div>
        );
      })}
    </div>
  );
}
