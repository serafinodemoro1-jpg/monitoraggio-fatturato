import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { parseExcelWorkbook } from '../utils/excelParser';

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
      const payload = parsed.map(r => ({
        ...r, agent_id: map.get(r.agent_name.toLowerCase()) || null
      }));
      const { error } = await supabase.from('monthly_reports')
        .upsert(payload, { onConflict: 'year,month,agent_name,client_code' });
      if (error) throw error;
      alert(`Importate ${payload.length} righe con successo!`);
      onComplete();
    } catch (err: any) {
      alert('Errore importazione: ' + (err.details || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <label className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer hover:bg-emerald-700">
      {loading ? 'Caricamento...' : 'Carica Excel Gestionale'}
      <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} className="hidden" disabled={loading} />
    </label>
  );
}
