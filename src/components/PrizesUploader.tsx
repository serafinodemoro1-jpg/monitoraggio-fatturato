import { useState } from 'react';
import { Award, ShieldCheck, Upload, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { parsePrizesWorkbook } from '../utils/parsePrizesWorkbook';
import { downloadAgentPrizesTemplate, downloadAmPrizesTemplate } from '../utils/exportPrizesTemplate';

export function PrizesUploader({ year, onComplete }: { year: number; onComplete: () => void }) {
  const [loading, setLoading] = useState<'agent' | 'am' | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>, type: 'agent' | 'am') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(type);
    try {
      const code = type === 'am' ? 'PREMI_AM' : 'PREMI_AGENTE';
      const parsed = parsePrizesWorkbook(await file.arrayBuffer(), year, type);
      await supabase.from('monthly_reports').delete().eq('year', year).eq('client_code', code);
      const { error } = await supabase.from('monthly_reports').insert(parsed);
      if (error) throw error;
      alert(`Importati ${parsed.length} record premi (${type === 'am' ? 'Area Manager' : 'Agenti'})!`);
      onComplete();
    } catch (err: any) { alert('Errore importazione premi: ' + (err.details || err.message)); }
    finally { setLoading(null); e.target.value = ''; }
  };
  return (
    <div className="flex flex-col gap-2 pt-2 border-t border-white/15">
      <button type="button" onClick={downloadAgentPrizesTemplate} className="w-full flex items-center justify-center gap-1.5 bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 border border-amber-300/30 px-3 py-2 rounded-xl text-xs font-semibold transition-all">
        <Award className="w-4 h-4 text-amber-300" />Template Premi Agenti
      </button>
      <label className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer shadow-md transition-all">
        {loading === 'agent' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        {loading === 'agent' ? 'Caricamento...' : 'Carica Premi Agenti'}
        <input type="file" accept=".xlsx,.xls,.csv" onChange={e => handleFile(e, 'agent')} className="hidden" disabled={loading !== null} />
      </label>
      <button type="button" onClick={downloadAmPrizesTemplate} className="w-full flex items-center justify-center gap-1.5 bg-fuchsia-400/20 hover:bg-fuchsia-400/30 text-fuchsia-200 border border-fuchsia-300/30 px-3 py-2 rounded-xl text-xs font-semibold transition-all mt-1">
        <ShieldCheck className="w-4 h-4 text-fuchsia-300" />Template Premi Area Manager
      </button>
      <label className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-fuchsia-500 to-purple-600 hover:from-fuchsia-400 hover:to-purple-500 text-white px-3 py-2 rounded-xl text-xs font-bold cursor-pointer shadow-md transition-all">
        {loading === 'am' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        {loading === 'am' ? 'Caricamento...' : 'Carica Premi Area Manager'}
        <input type="file" accept=".xlsx,.xls,.csv" onChange={e => handleFile(e, 'am')} className="hidden" disabled={loading !== null} />
      </label>
    </div>
  );
}
