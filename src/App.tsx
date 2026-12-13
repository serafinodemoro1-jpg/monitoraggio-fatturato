import { useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabaseClient';
import { Login } from './components/Login';
import { KpiCards } from './components/KpiCards';
import { DrilldownTable } from './components/DrilldownTable';
import { ExcelUploader } from './components/ExcelUploader';
import { MonthlyChart } from './components/MonthlyChart';
import { useDashboardData } from './hooks/useDashboardData';
import { MONTHS } from './utils/formatters';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<string>('agent');
  const [rows, setRows] = useState<any[]>([]);
  const [year, setYear] = useState<number>(2026);
  const [month, setMonth] = useState<number>(12);
  const [agentFilter, setAgentFilter] = useState<string>('');

   const loadData = async () => {
    if (!session?.user?.id) return;
    const { data: prof } = await supabase.from('profiles')
      .select('role').eq('id', session.user.id).maybeSingle();
    if (prof?.role) setRole(prof.role);
    const { data } = await supabase.from('monthly_reports').select('*').in('year', [year, year - 1]);
    setRows(data || []);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: l } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => l.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (session) loadData(); }, [session, year]);
  const { totals, agents, clients, chart } = useDashboardData(rows, year, month, agentFilter);
  if (!session) return <Login />;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="text-xl font-bold text-slate-800">Monitoraggio Fatturato</h1>
        <div className="flex flex-wrap items-center gap-2">
          <select value={year} onChange={e => setYear(Number(e.target.value))} className="border bg-white p-2 rounded-lg text-sm">
            {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <select value={month} onChange={e => setMonth(Number(e.target.value))} className="border bg-white p-2 rounded-lg text-sm">
            {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          {role === 'area_manager' && <ExcelUploader year={year} onComplete={loadData} />}
          <button onClick={() => supabase.auth.signOut()} className="text-sm text-red-600 px-3 py-2">Esci</button>
        </div>
      </div>

      <KpiCards {...totals} />
      <MonthlyChart data={chart} />

      {role === 'area_manager' && (
        <DrilldownTable title="Riepilogo per Agente (clicca per filtrare i clienti)" rows={agents}
          onSelect={ag => setAgentFilter(prev => prev === ag ? '' : ag)} />
      )}

      <DrilldownTable
        title={agentFilter ? `Clienti di ${agentFilter} (clicca sull'agente sopra per resettare)` : 'Dettaglio Clienti'}
        rows={clients} />
    </div>
  );
}
