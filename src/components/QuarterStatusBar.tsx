import { CheckCircle2, XCircle, Clock } from 'lucide-react';

export interface QStatus { q1: boolean | null; q2: boolean | null; q3: boolean | null; q4: boolean | null; }

interface Props {
  status: QStatus;
  activeMonth: number;
  onSelectQuarter: (month: number) => void;
}

export function QuarterStatusBar({ status, activeMonth, onSelectQuarter }: Props) {
  const quarters: { key: keyof QStatus; label: string; month: number }[] = [
    { key: 'q1', label: 'Q1 (Mar)', month: 3 },
    { key: 'q2', label: 'Q2 (Giu)', month: 6 },
    { key: 'q3', label: 'Q3 (Set)', month: 9 },
    { key: 'q4', label: 'Q4 (Dic)', month: 12 },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {quarters.map(q => {
        const val = status[q.key];
        const isSelected = activeMonth === q.month;
        const style = val === null
          ? 'bg-white/80 border-slate-200 text-slate-500 hover:border-indigo-300'
          : val
            ? 'bg-gradient-to-r from-emerald-500 to-teal-600 border-emerald-500 text-white shadow-md shadow-emerald-500/20'
            : 'bg-gradient-to-r from-rose-500 to-red-600 border-rose-500 text-white shadow-md shadow-rose-500/20';
        return (
          <button
            key={q.key}
            type="button"
            onClick={() => onSelectQuarter(q.month)}
            className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all hover:-translate-y-0.5 cursor-pointer ${style} ${isSelected ? 'ring-4 ring-indigo-400/70 scale-[1.02]' : ''}`}
          >
            <div>
              <p className="text-sm font-extrabold tracking-tight flex items-center gap-1.5">
                {q.label}
                {isSelected && <span className="text-[10px] uppercase px-1.5 py-0.5 rounded-full bg-white/25 backdrop-blur-xs">Attivo</span>}
              </p>
              <p className="text-xs opacity-90 font-medium">{val === null ? 'N/D' : val ? 'Target Raggiunto' : 'Non Raggiunto'}</p>
            </div>
            {val === null ? <Clock className="w-5 h-5 opacity-50" /> : val ? <CheckCircle2 className="w-6 h-6 text-emerald-100" /> : <XCircle className="w-6 h-6 text-rose-100" />}
          </button>
        );
      })}
    </div>
  );
}


