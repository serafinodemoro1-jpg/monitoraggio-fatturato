import { CheckCircle2, XCircle, Clock } from 'lucide-react';

export interface QStatus { q1: boolean | null; q2: boolean | null; q3: boolean | null; q4: boolean | null; }

export function QuarterStatusBar({ status }: { status: QStatus }) {
  const quarters: { key: keyof QStatus; label: string; sub: string }[] = [
    { key: 'q1', label: 'Q1 (Mar)', sub: '1° Trimestre' },
    { key: 'q2', label: 'Q2 (Giu)', sub: '2° Trimestre' },
    { key: 'q3', label: 'Q3 (Set)', sub: '3° Trimestre' },
    { key: 'q4', label: 'Q4 (Dic)', sub: '4° Trimestre' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {quarters.map(q => {
        const val = status[q.key];
        const style = val === null
          ? 'bg-white/80 border-slate-200 text-slate-500'
          : val
            ? 'bg-gradient-to-r from-emerald-500 to-teal-600 border-emerald-500 text-white shadow-md shadow-emerald-500/20'
            : 'bg-gradient-to-r from-rose-500 to-red-600 border-rose-500 text-white shadow-md shadow-rose-500/20';
        return (
          <div key={q.key} className={`p-3.5 rounded-2xl border flex items-center justify-between transition-transform hover:-translate-y-0.5 ${style}`}>
            <div><p className="text-sm font-extrabold tracking-tight">{q.label}</p><p className="text-xs opacity-90 font-medium">{val === null ? 'N/D' : val ? 'Target Raggiunto' : 'Non Raggiunto'}</p></div>
            {val === null ? <Clock className="w-5 h-5 opacity-50" /> : val ? <CheckCircle2 className="w-6 h-6 text-emerald-100" /> : <XCircle className="w-6 h-6 text-rose-100" />}
          </div>
        );
      })}
    </div>
  );
}
