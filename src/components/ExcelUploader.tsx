import { useState } from 'react';
import { Download, Upload, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { parseExcelWorkbook } from '../utils/excelParser';
import { downloadExcelTemplate } from '../utils/exportTemplate';
import { checkExcelAnomalies, DiffReport } from '../utils/checkAnomalies';
import { AnomalyModal } from './AnomalyModal';

export function ExcelUploader({ year, onComplete }: { year: number; onComplete: () => void }) {
  const [loading, setLoading] = useState(false);
  const [pendingRows, setPendingRows] = useState<any[] | null>(null);
  const [diff, setDiff] = useState<DiffReport | null>(null);
  const [profiles, setProfiles] = useState<{ id: string; full_name: string }[]>([]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const parsed = parseExcelWorkbook(await file.arrayBuffer(), year);
      const { data: profs } = await supabase.from('profiles').select('id, full_name');
      setProfiles(profs || []);
      const report = await checkExcelAnomalies(parsed, year);
      const hasAlerts = report.missingAgents.length > 0 || report.newClients.length > 0 || report.reassigned.length > 0;
      if (hasAlerts) {
        setPendingRows(parsed);
        setDiff(report);
      } else {
        await saveRows(parsed, profs || [], {});
      }
    } catch (err: any) { alert('Errore: ' + (err.details || err.message)); }
    finally { setLoading(false); e.target.value = ''; }
  };
  const saveRows = async (rows: any[], profList: typeof profiles, mapping: Record<string, string>) => {
    setLoading(true);
    try {
      const zeros = { wallpaint: 0, facade: 0, lacquers: 0, light_protective: 0, lic: 0, etics: 0, extra_budget: 0, pipeline_attiva: 0, target_premio_q: 0, target_premio_year: 0 };
      const map = new Map(profList.map(p => [p.full_name.trim().toLowerCase(), p.id]));
      const payload = rows.map(r => {
        const finalAgent = mapping[r.agent_name] || r.agent_name;
        return { ...zeros, ...r, agent_name: finalAgent, agent_id: map.get(finalAgent.trim().toLowerCase()) || null };
      });
      const { error } = await supabase.from('monthly_reports').upsert(payload, { onConflict: 'year,month,agent_name,client_code' });
      if (error) throw error;
      alert(`Importate ${payload.length} righe con successo!`);
      setDiff(null);
      setPendingRows(null);
      onComplete();
    } catch (err: any) { alert('Errore salvataggio: ' + (err.details || err.message)); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={downloadExcelTemplate} className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 px-3 py-2 rounded-xl text-sm font-medium backdrop-blur-sm transition-all">
        <Download className="w-4 h-4 text-sky-200" />Scarica Template
      </button>
      <label className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer shadow-md shadow-emerald-950/20 transition-all">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        {loading ? 'Analisi...' : 'Carica Excel Gestionale'}
        <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} className="hidden" disabled={loading} />
      </label>
      {diff && pendingRows && (
        <AnomalyModal diff={diff} profiles={profiles} onCancel={() => { setDiff(null); setPendingRows(null); }} onConfirm={(m) => saveRows(pendingRows, profiles, m)} />
      )}
    </div>
  );
}
