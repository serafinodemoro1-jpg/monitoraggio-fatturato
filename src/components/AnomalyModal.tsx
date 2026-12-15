import { useState } from 'react';
import { AlertTriangle, UserPlus, ArrowRightLeft, X, Check } from 'lucide-react';
import { DiffReport } from '../utils/checkAnomalies';

interface Props {
  diff: DiffReport;
  profiles: { id: string; full_name: string }[];
  onCancel: () => void;
  onConfirm: (agentMapping: Record<string, string>) => void;
}

export function AnomalyModal({ diff, profiles, onCancel, onConfirm }: Props) {
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const allMapped = diff.missingAgents.every(ag => Boolean(mapping[ag]));

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden text-slate-800">
        <div className="p-4 border-b flex items-center justify-between bg-amber-50">
          <h3 className="font-bold text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" /> Verifica Anomalie Excel
          </h3>
          <button onClick={onCancel}><X className="w-5 h-5 text-slate-500" /></button>
        </div>
        <div className="p-4 overflow-y-auto space-y-4 text-sm">
          {diff.missingAgents.length > 0 && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
              <p className="font-bold text-rose-800">Agenti non trovati ({diff.missingAgents.length}) - Associa o crea:</p>
              {diff.missingAgents.map(ag => (
                <div key={ag} className="flex items-center justify-between gap-2">
                  <span className="font-medium text-rose-900">{ag}</span>
                  <select value={mapping[ag] || ''} onChange={e => setMapping({ ...mapping, [ag]: e.target.value })} className="border rounded-lg px-2 py-1 text-xs bg-white">
                    <option value="">-- Seleziona Azione --</option>
                    <option value={ag}>➕ Crea nuova risorsa ({ag})</option>
                    {profiles.map(p => <option key={p.id} value={p.full_name}>{p.full_name}</option>)}
                  </select>
                </div>
              ))}
            </div>
          )}
          {diff.reassigned.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
              <p className="font-bold text-amber-800 flex items-center gap-1 mb-1"><ArrowRightLeft className="w-4 h-4" /> Cambi Assegnazione ({diff.reassigned.length})</p>
              <ul className="text-xs space-y-1 text-amber-900">{diff.reassigned.map(c => <li key={c.code}><b>{c.name}</b>: {c.oldAgent} → {c.newAgent}</li>)}</ul>
            </div>
          )}
          {diff.newClients.length > 0 && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <p className="font-bold text-emerald-800 flex items-center gap-1 mb-1"><UserPlus className="w-4 h-4" /> Nuovi Clienti ({diff.newClients.length})</p>
              <ul className="text-xs space-y-1 text-emerald-900">{diff.newClients.map(c => <li key={c.code}><b>{c.name}</b> ({c.code}) → {c.agent}</li>)}</ul>
            </div>
          )}
        </div>
        <div className="p-4 border-t bg-slate-50 flex justify-end gap-2">
          <button onClick={onCancel} className="px-4 py-2 rounded-xl text-sm font-medium border bg-white">Annulla</button>
          <button disabled={!allMapped} onClick={() => onConfirm(mapping)} className="px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white disabled:opacity-40 flex items-center gap-1">
            <Check className="w-4 h-4" /> Conferma e Importa
          </button>
        </div>
      </div>
    </div>
  );
}
