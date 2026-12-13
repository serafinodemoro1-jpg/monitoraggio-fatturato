import { useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { BarChart3, Layers, LogOut, Sparkles } from 'lucide-react';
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-sky-50/60 pb-10">
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/15 backdrop-blur-sm rounded-xl border border-white/20 shadow-inner">
              <BarChart3 className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight flex items-center gap-1.5">Monitoraggio Fatturato <Sparkles className="w-4 h-4 text-amber-300" /></h1>
              <p className="text-xs text-indigo-200">Performance commerciale • {MONTHS[month - 1]} {year}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setShowFamilies(v => !v)} className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm ${showFamilies ? 'bg-amber-400 text-slate-900 shadow-amber-500/30' : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'}`}><Layers className="w-4 h-4" />{showFamilies ? 'Nascondi Famiglie' : 'Monitoraggio Famiglie'}</button>
            {role === 'commercial_director' && areas.length > 1 && (
              <select value={areaFilter} onChange={e => { setAreaFilter(e.target.value); setAgentFilter(''); setClientFilter(''); }} className="bg-white/15 text-white border border-white/25 px-3 py-2 rounded-xl text-sm font-medium backdrop-blur-sm focus:outline-none"><option value="" className="text-slate-800">Tutta Italia ({areas.length} Aree)</option>{areas.map(a => <option key={a} value={a} className="text-slate-800">{a}</option>)}</select>
            )}
            <select value={year} onChange={e => setYear(Number(e.target.value))} className="bg-white/15 text-white border border-white/25 px-3 py-2 rounded-xl text-sm font-medium backdrop-blur-sm focus:outline-none">{[2025, 2026, 2027].map(y => <option key={y} value={y} className="text-slate-800">{y}</option>)}</select>
            <select value={month} onChange={e => setMonth(Number(e.target.value))} className="bg-white/15 text-white border border-white/25 px-3 py-2 rounded-xl text-sm font-medium backdrop-blur-sm focus:outline-none">{MONTHS.map((m, i) => <option key={i} value={i + 1} className="text-slate-800">{m}</option>)}</select>
            {isManager && <ExcelUploader year={year} onComplete={loadData} />}
            <button onClick={() => supabase.auth.signOut()} className="flex items-center gap-1 text-sm font-medium text-rose-100 hover:text-white bg-rose-500/25 hover:bg-rose-500/40 border border-rose-300/30 px-3 py-2 rounded-xl transition-all"><LogOut className="w-4 h-4" />Esci</button>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-5">
        <div className="flex flex-wrap items-center gap-2 mb-5 text-sm">
          <button onClick={() => { setAreaFilter(''); setAgentFilter(''); setClientFilter(''); }} className={`px-3.5 py-1.5 rounded-full transition-all shadow-sm ${!areaFilter && !agentFilter && !clientFilter ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-indigo-500/25' : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-300'}`}>{role === 'commercial_director' ? 'Tutta Italia' : role === 'area_manager' ? 'La Mia Area' : 'Il Mio Riepilogo'}</button>
          {areaFilter && <button onClick={() => { setAgentFilter(''); setClientFilter(''); }} className="px-3.5 py-1.5 rounded-full bg-white border border-indigo-200 text-indigo-700 font-medium shadow-sm">Area: {areaFilter}</button>}
          {agentFilter && <button onClick={() => setClientFilter('')} className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-sm">Agente: {agentFilter} ✕</button>}
          {clientFilter && <span className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold shadow-sm">Cliente: {selectedClientName} <button onClick={() => setClientFilter('')} className="ml-1 hover:text-amber-200">✕</button></span>}
        </div>
        <KpiCards {...totals} />
        <QuarterStatusBar status={qStatus} />
        {showFamilies && <FamilyMonitorGrid families={families} pyFamilies={pyFamilies} />}
        {isManager && <DrilldownTable title={`Riepilogo per Agente (${agents.length})`} rows={agents} selectedKey={agentFilter} search={agentSearch} onSearch={setAgentSearch} onSelect={ag => { setAgentFilter(prev => prev === ag ? '' : ag); setClientFilter(''); }} />}
        <DrilldownTable title={agentFilter ? `Clienti di ${agentFilter} (${clients.length})` : `Dettaglio Clienti (${clients.length})`} rows={clients} selectedKey={clientFilter} search={clientSearch} onSearch={setClientSearch} onSelect={cl => setClientFilter(prev => prev === cl ? '' : cl)} />
      </div>
    </div>
  );
}
