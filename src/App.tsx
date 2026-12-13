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
  const [clientFilter, setClientFilter] = useState<string>('');
  const [agentSearch, setAgentSearch] = useState<string>('');
  const [clientSearch, setClientSearch] = useState<string>('');

  const loadData = async () => {
    if (!session?.user?.id) return;
    const { data: prof } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
    if (prof?.role) setRole(prof.role);
    let all: any[] = [];
    for (let from = 0; from < 20000; from += 1000) {
      const { data } = await supabase.from('monthly_reports').select('*').in('year', [year, year - 1]).range(from, from + 999);
      if (!data?.length) break;
      all = all.concat(data);
      if (data.length < 1000) break;
    }
    setRows(all);
  };
