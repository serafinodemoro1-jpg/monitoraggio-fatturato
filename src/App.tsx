import { useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabaseClient';
import { Login } from './components/Login';
import { KpiCards } from './components/KpiCards';
import { DrilldownTable } from './components/DrilldownTable';
import { ExcelUploader } from './components/ExcelUploader';
import { FamilyMonitorGrid } from './components/FamilyMonitorGrid';
import { QuarterStatusBar } from './components/QuarterStatusBar';
import { useDashboardData } from './hooks/useDashboardData';
import { MONTHS } from './utils/formatters';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<string>('agent');
  const [rows, setRows] = useState<any[]>([]);
  const [year, setYear] = useState<number>(2026);
  const [month, setMonth] = useState<number>(12);
  const [areaFilter, setAreaFilter] = useState<string>('');
  const [agentFilter, setAgentFilter] = useState<string>('');
  const [clientFilter, setClientFilter] = useState<string>('');
  const [agentSearch, setAgentSearch] = useState<string>('');
  const [clientSearch, setClientSearch] = useState<string>('');
  const [showFamilies, setShowFamilies] = useState<boolean>(false);

  const loadData = async () => {
    if (!session?.user?.id) return;
    const { data: prof } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
    if (prof?.role) setRole(prof.role);
    let all: any[] = [];
    for (let from = 0; from < 10000000; from += 1000) {
      const { data } = await supabase.from('monthly_reports').select('*').in('year', [year, year - 1]).range(from, from + 999);
      if (!data?.length) break;
      all = all.concat(data);
      if (data.length < 1000) break;
    }
    setRows(all);
  };
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: l } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => l.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (session) loadData(); }, [session, year]);

  const isManager = role === 'commercial_director' || role === 'area_manager';
  const areas = Array.from(new Set(rows.map(r => r.area_name).filter(Boolean))).sort();
  const areaRows = areaFilter ? rows.filter(r => r.area_name === areaFilter) : rows;
  const { totals, agents, clients, families, pyFamilies, qStatus } = useDashboardData(areaRows, year, month, agentFilter, clientFilter, agentSearch, clientSearch);
  if (!session) return <Login />;
  const selectedClientName = clients.find(c => c.key === clientFilter)?.label || clientFilter;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        <h1 className="text-xl font-bold text-slate-800">Monitoraggio Fatturato</h1>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setShowFamilies(v => !v)} className={`px-3 py-2 rounded-lg text-sm font-medium border ${showFamilies ? 'bg-slate-800 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'}`}>{showFamilies ? 'Nascondi Famiglie' : 'Monitoraggio Famiglie'}</button>
          {role === 'commercial_director' && areas.length > 1 && (
            <select value={areaFilter} onChange={e => { setAreaFilter(e.target.value); setAgentFilter(''); setClientFilter(''); }} className="border bg-white p-2 rounded-lg text-sm"><option value="">Tutta Italia ({areas.length} Aree)</option>{areas.map(a => <option key={a} value={a}>{a}</option>)}</select>
          )}
          <select value={year} onChange={e => setYear(Number(e.target.value))} className="border bg-white p-2 rounded-lg text-sm">{[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}</select>
          <select value={month} onChange={e => setMonth(Number(e.target.value))} className="border bg-white p-2 rounded-lg text-sm">{MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}</select>
          {isManager && <ExcelUploader year={year} onComplete={loadData} />}
          <button onClick={() => supabase.auth.signOut()} className="text-sm text-red-600 px-3 py-2">Esci</button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 mb-4 text-sm">
        <button onClick={() => { setAreaFilter(''); setAgentFilter(''); setClientFilter(''); }} className={`px-3 py-1 rounded-full ${!areaFilter && !agentFilter && !clientFilter ? 'bg-blue-600 text-white font-medium' : 'bg-white border text-slate-700'}`}>{role === 'commercial_director' ? 'Tutta Italia' : role === 'area_manager' ? 'La Mia Area' : 'Il Mio Riepilogo'}</button>
        {areaFilter && <button onClick={() => { setAgentFilter(''); setClientFilter(''); }} className="px-3 py-1 rounded-full bg-white border text-slate-700">Area: {areaFilter}</button>}
        {agentFilter && <button onClick={() => setClientFilter('')} className="px-3 py-1 rounded-full bg-blue-600 text-white font-medium">Agente: {agentFilter} ✕</button>}
        {clientFilter && <span className="px-3 py-1 rounded-full bg-blue-600 text-white font-medium">Cliente: {selectedClientName} <button onClick={() => setClientFilter('')} className="ml-1">✕</button></span>}
      </div>
      <KpiCards {...totals} />
      <QuarterStatusBar status={qStatus} />
      {showFamilies && <FamilyMonitorGrid families={families} pyFamilies={pyFamilies} />}
      {isManager && <DrilldownTable title={`Riepilogo per Agente (${agents.length})`} rows={agents} selectedKey={agentFilter} search={agentSearch} onSearch={setAgentSearch} onSelect={ag => { setAgentFilter(prev => prev === ag ? '' : ag); setClientFilter(''); }} />}
      <DrilldownTable title={agentFilter ? `Clienti di ${agentFilter} (${clients.length})` : `Dettaglio Clienti (${clients.length})`} rows={clients} selectedKey={clientFilter} search={clientSearch} onSearch={setClientSearch} onSelect={cl => setClientFilter(prev => prev === cl ? '' : cl)} />
    </div>
  );
}
