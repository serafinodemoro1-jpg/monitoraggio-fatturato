import { useMemo } from 'react';
import { SummaryRow } from '../components/DrilldownTable';
import { FamilyTotals } from '../components/FamilyMonitorGrid';
import { QStatus } from '../components/QuarterStatusBar';

export function useDashboardData(rows: any[], year: number, month: number, agentFilter: string, clientFilter: string, agentSearch: string, clientSearch: string) {
  return useMemo(() => {
    const isPrize = (r: any) => r.client_code === 'PREMI_AGENTE' || r.client_code === 'PREMI_AM';
    const yrRows = rows.filter(r => r.year === year && !isPrize(r));
    const scope = yrRows.filter(r => (!agentFilter || r.agent_name === agentFilter) && (!clientFilter || r.client_code === clientFilter));
    const pyMonthRows = rows.filter(r => r.year === year - 1 && r.month === month && !isPrize(r));
    const pyMap = new Map(pyMonthRows.map(r => [`${r.agent_name}__${r.client_code}`, r]));
    const checkQ = (list: any[], m: number): boolean | null => {
      const sub = list.filter(r => r.month === m);
      const t = sub.reduce((s, r) => s + Number(r.target_quarter || 0), 0);
      if (t <= 0) return null;
      const ytdVal = list.filter(r => r.month === month).reduce((s, r) => s + Number(r.to_ytd || 0), 0);
      if (ytdVal >= t) return true;
      return month >= m - 2 ? false : null;
    };
    const qStatus: QStatus = { q1: checkQ(scope, 3), q2: checkQ(scope, 6), q3: checkQ(scope, 9), q4: checkQ(scope, 12) };
    const curr = yrRows.filter(r => r.month === month);
    const agMap = new Map<string, SummaryRow>(), allClients: SummaryRow[] = [];
    curr.forEach(r => {
      const pyR = pyMap.get(`${r.agent_name}__${r.client_code}`);
      const clRows = yrRows.filter(x => x.agent_name === r.agent_name && x.client_code === r.client_code);
      const cQ: QStatus = { q1: checkQ(clRows, 3), q2: checkQ(clRows, 6), q3: checkQ(clRows, 9), q4: checkQ(clRows, 12) };
      const pyRev = Number(r.py_month || 0) > 0 ? Number(r.py_month) : Number(pyR?.to_month || 0);
      const it = { monthRev: Number(r.to_month || 0), pyMonthRev: pyRev, targetMonth: Number(r.target_month || 0), ytd: Number(r.to_ytd || 0), pyYtd: Number(pyR?.to_ytd || 0), targetQ: Number(r.target_quarter || 0), openOrder: Number(r.open_order || 0), picking: Number(r.picking || 0), premioQ: Number(r.target_premio_q || 0), premioYear: Number(r.target_premio_year || 0), qStatus: cQ };
      const ag = agMap.get(r.agent_name) || { key: r.agent_name, label: r.agent_name, monthRev: 0, pyMonthRev: 0, targetMonth: 0, ytd: 0, pyYtd: 0, targetQ: 0, openOrder: 0, picking: 0, premioQ: 0, premioYear: 0, qStatus };
      agMap.set(r.agent_name, { ...ag, monthRev: ag.monthRev + it.monthRev, pyMonthRev: ag.pyMonthRev + it.pyMonthRev, targetMonth: ag.targetMonth + it.targetMonth, ytd: ag.ytd + it.ytd, pyYtd: ag.pyYtd + it.pyYtd, targetQ: ag.targetQ + it.targetQ, openOrder: ag.openOrder + it.openOrder, picking: ag.picking + it.picking, premioQ: ag.premioQ + it.premioQ, premioYear: ag.premioYear + it.premioYear });
      if (!agentFilter || r.agent_name === agentFilter) allClients.push({ key: r.client_code, label: r.client_name, subLabel: `(${r.client_code})`, ...it });
    });
    const sortGap = (a: SummaryRow, b: SummaryRow) => (a.ytd - a.targetQ) - (b.ytd - b.targetQ);
    const agents = Array.from(agMap.values()).map(a => {
      const agRows = yrRows.filter(x => x.agent_name === a.key);
      return { ...a, qStatus: { q1: checkQ(agRows, 3), q2: checkQ(agRows, 6), q3: checkQ(agRows, 9), q4: checkQ(agRows, 12) } };
    }).filter(a => (!agentFilter || a.key === agentFilter) && a.label.toLowerCase().includes(agentSearch.toLowerCase())).sort(sortGap);
    const clients = allClients.filter(c => (!clientFilter || c.key === clientFilter) && `${c.label} ${c.subLabel}`.toLowerCase().includes(clientSearch.toLowerCase())).sort(sortGap);
    const active = clientFilter ? allClients.filter(c => c.key === clientFilter) : allClients;
    const totals = active.reduce((a, b) => ({ ...a, monthRev: a.monthRev + b.monthRev, pyMonthRev: a.pyMonthRev + b.pyMonthRev, targetMonth: a.targetMonth + b.targetMonth, openOrder: a.openOrder + b.openOrder, picking: a.picking + b.picking, ytd: a.ytd + b.ytd, pyYtd: a.pyYtd + b.pyYtd, targetQ: a.targetQ + b.targetQ, premioQ: a.premioQ + b.premioQ, premioYear: a.premioYear + b.premioYear }), { monthRev: 0, pyMonthRev: 0, targetMonth: 0, pyYtd: 0, openOrder: 0, picking: 0, ytd: 0, targetQ: 0, premioQ: 0, premioYear: 0 });
    const buildFam = (y: number, code: string): FamilyTotals => {
      const l = rows.filter(r => r.year === y && r.month === month && r.client_code === code && (!agentFilter || r.agent_name === agentFilter));
      const s = (k: keyof FamilyTotals) => l.reduce((acc, r) => acc + Number(r[k] || 0), 0);
      return { wallpaint: s('wallpaint'), facade: s('facade'), lacquers: s('lacquers'), light_protective: s('light_protective'), lic: s('lic'), etics: s('etics'), extra_budget: s('extra_budget'), pipeline_attiva: s('pipeline_attiva') };
    };
    return {
      totals, agents, clients, qStatus,
      amFam: buildFam(year, 'PREMI_AM'), pyAmFam: buildFam(year - 1, 'PREMI_AM'),
      agFam: buildFam(year, 'PREMI_AGENTE'), pyAgFam: buildFam(year - 1, 'PREMI_AGENTE')
    };
  }, [rows, year, month, agentFilter, clientFilter, agentSearch, clientSearch]);
}
