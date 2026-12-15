import { useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { Award, BarChart3, Building2, Layers, LayoutDashboard, LogOut, Sparkles } from 'lucide-react';
import { supabase } from './lib/supabaseClient';
import { Login } from './components/Login';
import { KpiCards } from './components/KpiCards';
import { DrilldownTable } from './components/DrilldownTable';
import { ExcelUploader } from './components/ExcelUploader';
import { PrizesUploader } from './components/PrizesUploader';
import { FamilyMonitorGrid } from './components/FamilyMonitorGrid';
import { QuarterStatusBar } from './components/QuarterStatusBar';
import { useDashboardData } from './hooks/useDashboardData';
import { MONTHS } from './utils/formatters';

export default function App() {
  const now = new Date();
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<string>('agent');
  const [rows, setRows] = useState<any[]>([]);
  const [year, setYear] = useState<number>(now.getFullYear());
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [prevMonth, setPrevMonth] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'clients'>('overview');
  const [areaFilter, setAreaFilter] = useState<string>('');
  const [agentFilter, setAgentFilter] = useState<string>('');
  const [clientFilter, setClientFilter] = useState<string>('');
  const [agentSearch, setAgentSearch] = useState<string>('');
  const [clientSearch, setClientSearch] = useState<string>('');
  const [showAmPrizes, setShowAmPrizes] = useState<boolean>(false);
  const [showAgentPrizes, setShowAgentPrizes] = useState<boolean>(false);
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
  const isDirector = role === 'commercial_director';
  const isAreaManager = role === 'area_manager';
  const isManager = isDirector || isAreaManager;
  const areas = Array.from(new Set(rows.map(r => r.area_name).filter(Boolean))).sort();
  const areaRows = areaFilter ? rows.filter(r => r.area_name === areaFilter) : rows;
  const { totals, agents, clients, qStatus, amFam, pyAmFam, agFam, pyAgFam } = useDashboardData(areaRows, year, month, agentFilter, clientFilter, agentSearch, clientSearch);
  if (!session) return <Login />;
  const selectedClientName = clients.find(c => c.key === clientFilter)?.label || clientFilter;
  const handleSelectQuarter = (qMonth: number) => {
    if (month === qMonth && prevMonth !== null) { setMonth(prevMonth); setPrevMonth(null); }
    else { if (prevMonth === null) setPrevMonth(month); setMonth(qMonth); }
  };
  const hasAmData = Object.values(amFam).some(v => v > 0);
  const hasAgData = Object.values(agFam).some(v => v > 0);
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-sky-50/60 flex flex-col lg:flex-row">
      <aside className="lg:w-64 shrink-0 bg-gradient-to-b from-blue-800 via-indigo-800 to-violet-900 text-white shadow-xl flex flex-col justify-between">
        <div className="p-4">
          <div className="flex items-center justify-between lg:mb-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-white/15 rounded-xl border border-white/20"><BarChart3 className="w-5 h-5 text-amber-300" /></div>
              <div><h1 className="text-base font-extrabold tracking-tight flex items-center gap-1">Monitoraggio <Sparkles className="w-3.5 h-3.5 text-amber-300" /></h1><p className="text-[11px] text-indigo-200">{MONTHS[month - 1]} {year}</p></div>
            </div>
            <button onClick={() => supabase.auth.signOut()} className="lg:hidden flex items-center gap-1 text-xs font-semibold text-rose-100 bg-rose-500/30 px-2.5 py-1.5 rounded-xl"><LogOut className="w-3.5 h-3.5" />Esci</button>
          </div>
          <nav className="grid grid-cols-2 lg:grid-cols-1 gap-2 mt-3 lg:mt-0">
            <button onClick={() => setActiveTab('overview')} className={`flex items-center justify-center lg:justify-start gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'overview' ? 'bg-white text-indigo-900 shadow-md' : 'text-indigo-100 hover:bg-white/10'}`}>
              <LayoutDashboard className="w-4 h-4 shrink-0" />Panoramica
            </button>
            <button onClick={() => setActiveTab('clients')} className={`flex items-center justify-center lg:justify-start gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'clients' ? 'bg-white text-indigo-900 shadow-md' : 'text-indigo-100 hover:bg-white/10'}`}>
              <Building2 className="w-4 h-4 shrink-0" />Dettaglio Clienti <span className={`ml-auto text-[11px] px-2 py-0.5 rounded-full ${activeTab === 'clients' ? 'bg-indigo-100 text-indigo-800' : 'bg-white/15 text-white'}`}>{clients.length}</span>
            </button>
          </nav>
          <div className="mt-4 pt-4 border-t border-white/15 space-y-2">
            {isManager && hasAmData && (
              <button onClick={() => { setShowAmPrizes(v => !v); setShowAgentPrizes(false); }} className={`w-full flex items-center justify-center lg:justify-start gap-2 px-3 py-2 rounded-xl text-xs font-bold tracking-wide transition-all ${showAmPrizes ? 'bg-amber-400 text-slate-900' : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'}`}><Layers className="w-4 h-4 shrink-0" /><span className="truncate">{showAmPrizes ? 'NASCONDI PREMI AM' : 'PREMI AREA MANAGER'}</span></button>
            )}
            {hasAgData && (
              <button onClick={() => { setShowAgentPrizes(v => !v); setShowAmPrizes(false); }} className={`w-full flex items-center justify-center lg:justify-start gap-2 px-3 py-2 rounded-xl text-xs font-bold tracking-wide transition-all ${showAgentPrizes ? 'bg-emerald-400 text-slate-900' : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'}`}><Award className="w-4 h-4 shrink-0" /><span className="truncate">{showAgentPrizes ? 'NASCONDI PREMI AGENTI' : 'PREMI AGENTI'}</span></button>
            )}
            {isDirector && areas.length > 1 && (
              <select value={areaFilter} onChange={e => { setAreaFilter(e.target.value); setAgentFilter(''); setClientFilter(''); }} className="w-full bg-white/15 text-white border border-white/25 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium focus:outline-none"><option value="" className="text-slate-800">Tutta Italia ({areas.length})</option>{areas.map(a => <option key={a} value={a} className="text-slate-800">{a}</option>)}</select>
            )}
            <div className="grid grid-cols-2 gap-2">
              <select value={year} onChange={e => setYear(Number(e.target.value))} className="bg-white/15 text-white border border-white/25 px-2.5 py-2 rounded-xl text-xs sm:text-sm font-medium focus:outline-none">{[2025, 2026, 2027].map(y => <option key={y} value={y} className="text-slate-800">{y}</option>)}</select>
              <select value={month} onChange={e => { setMonth(Number(e.target.value)); setPrevMonth(null); }} className="bg-white/15 text-white border border-white/25 px-2.5 py-2 rounded-xl text-xs sm:text-sm font-medium focus:outline-none">{MONTHS.map((m, i) => <option key={i} value={i + 1} className="text-slate-800">{m}</option>)}</select>
            </div>
            {isDirector && <div className="pt-1 space-y-2"><ExcelUploader year={year} onComplete={loadData} /><PrizesUploader year={year} onComplete={loadData} /></div>}
          </div>
        </div>
        <div className="hidden lg:block p-4 border-t border-white/15">
          <button onClick={() => supabase.auth.signOut()} className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-rose-100 hover:text-white bg-rose-500/25 hover:bg-rose-500/40 border border-rose-300/30 px-3 py-2 rounded-xl transition-all"><LogOut className="w-4 h-4" />Esci</button>
        </div>
      </aside>
      <main className="flex-1 min-w-0 px-3.5 sm:px-6 py-4 sm:py-6">
        <div className="flex flex-wrap items-center gap-2 mb-4 text-xs sm:text-sm">
          <button onClick={() => { setAreaFilter(''); setAgentFilter(''); setClientFilter(''); }} className={`px-3.5 py-1.5 rounded-full transition-all shadow-sm ${!areaFilter && !agentFilter && !clientFilter ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold' : 'bg-white border border-slate-200 text-slate-700'}`}>{isDirector ? 'Tutta Italia' : isAreaManager ? 'La Mia Area' : 'Il Mio Riepilogo'}</button>
          {areaFilter && <button onClick={() => { setAgentFilter(''); setClientFilter(''); }} className="px-3 py-1.5 rounded-full bg-white border border-indigo-200 text-indigo-700 font-medium">Area: {areaFilter}</button>}
          {agentFilter && <button onClick={() => setClientFilter('')} className="px-3 py-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold">Agente: {agentFilter} ✕</button>}
          {clientFilter && <span className="px-3 py-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold">Cliente: {selectedClientName} <button onClick={() => setClientFilter('')} className="ml-1">✕</button></span>}
        </div>
        {isManager && hasAmData && showAmPrizes && <FamilyMonitorGrid title="PREMI AREA MANAGER" families={amFam} pyFamilies={pyAmFam} />}
        {hasAgData && showAgentPrizes && <FamilyMonitorGrid title="PREMI AGENTI" families={agFam} pyFamilies={pyAgFam} />}
        {activeTab === 'overview' ? (
          <>
            <KpiCards {...totals} />
            <QuarterStatusBar status={qStatus} activeMonth={month} onSelectQuarter={handleSelectQuarter} />
            {isManager && <DrilldownTable title={`Riepilogo per Agente (${agents.length})`} rows={agents} selectedKey={agentFilter} search={agentSearch} onSearch={setAgentSearch} onSelect={ag => { setAgentFilter(prev => prev === ag ? '' : ag); setClientFilter(''); }} />}
          </>
        ) : (
          <DrilldownTable title={agentFilter ? `Clienti di ${agentFilter} (${clients.length})` : `Dettaglio Clienti (${clients.length})`} rows={clients} selectedKey={clientFilter} search={clientSearch} onSearch={setClientSearch} onSelect={cl => setClientFilter(prev => prev === cl ? '' : cl)} />
        )}
      </main>
    </div>
  );
}
