import { useState } from 'react';
import { Award, Upload, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { parsePrizesWorkbook } from '../utils/parsePrizesWorkbook';
import { downloadPrizesTemplate } from '../utils/exportPrizesTemplate';

export function PrizesUploader({ year, onComplete }: { year: number; onComplete: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const parsed = parsePrizesWorkbook(await file.arrayBuffer(), year);
      const { error } = await supabase.from('monthly_reports').upsert(parsed, { onConflict: 'year,month,agent_name,client_code' });
      if (error) throw error;
      alert(`Importati ${parsed.length} record premi con successo!`);
      onComplete();
    } catch (err: any) { alert('Errore importazione premi: ' + (err.details || err.message)); }
    finally { setLoading(false); e.target.value = ''; }
  };

  return (
    <div className="flex flex-col gap-2 pt-2 border-t border-white/15">
      <button type="button" onClick={downloadPrizesTemplate} className="w-full flex items-center justify-center gap-1.5 bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 border border-amber-300/30 px-3 py-2 rounded-xl text-xs font-semibold transition-all">
        <Award className="w-4 h-4 text-amber-300" />Template Premi Agenti/AM
      </button>
      <label className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer shadow-md transition-all">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        {loading ? 'Caricamento...' : 'Carica Excel Premi'}
        <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} className="hidden" disabled={loading} />
      </label>
    </div>
  );
}
