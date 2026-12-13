import { useState } from 'react';
import { Download, Upload, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { parseExcelWorkbook } from '../utils/excelParser';
import { downloadExcelTemplate } from '../utils/exportTemplate';

export function ExcelUploader({ year, onComplete }: { year: number; onComplete: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const parsed = parseExcelWorkbook(await file.arrayBuffer(), year);
      const { data: profiles } = await supabase.from('profiles').select('id, full_name');
      const map = new Map(profiles?.map(p => [p.full_name.trim().toLowerCase(), p.id]));
      const payload = parsed.map(r => ({ ...r, agent_id: map.get(r.agent_name.toLowerCase()) || null }));
      const { error } = await supabase.from('monthly_reports').upsert(payload, { onConflict: 'year,month,agent_name,client_code' });
      if (error) throw error;
      alert(`Importate ${payload.length} righe con successo!`);
      onComplete();
    } catch (err: any) {
      alert('Errore importazione: ' + (err.details || err.message));
    } finally { setLoading(false); }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={downloadExcelTemplate} className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 px-3 py-2 rounded-xl text-sm font-medium backdrop-blur-sm transition-all">
        <Download className="w-4 h-4 text-sky-200" />Scarica Template
      </button>
      <label className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer shadow-md shadow-emerald-950/20 transition-all">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        {loading ? 'Caricamento...' : 'Carica Excel Gestionale'}
        <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} className="hidden" disabled={loading} />
      </label>
    </div>
  );
}
