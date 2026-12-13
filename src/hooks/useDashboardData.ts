import { useMemo } from 'react';
import { SummaryRow } from '../components/DrilldownTable';

export function useDashboardData(
  rows: any[], year: number, month: number,
  agentFilter: string, clientFilter: string, agentSearch: string, clientSearch: string
) {
  return useMemo(() => {
    const scope = rows.filter(r => (!agentFilter || r.agent_name === agentFilter) && (!clientFilter || r.client_code === clientFilter));
    const chart = Array.from({ length: month }, (_, i) => i + 1).map(m => ({
      month: m,
      ytd: scope.filter(r => r.year === year && r.month === m).reduce((s, r) => s + Number(r.to_ytd), 0),
      py: scope.filter(r => r.year === year - 1 && r.month === m).reduce((s, r) => s + Number(r.to_ytd), 0),
    }));
    const prevMonthRev = scope.filter(r => r.year === year && r.month === month - 1).reduce((s, r) => s + Number(r.to_month || 0), 0);
    const curr = rows.filter(r => r.year === year && r.month === month);
    const pyMap = new Map(rows.filter(r => r.year === year - 1 && r.month === month).map(r => [`${r.agent_name}|${r.client_code}`, Number(r.to_ytd || 0)]));
    const agMap = new Map<string, SummaryRow>();
    const allClients: SummaryRow[] = [];
    curr.forEach(r => {
      const k = `${r.agent_name}|${r.client_code}`;
      const it = { monthRev: Number(r.to_month || 0), ytd: Number(r.to_ytd || 0), pyYtd: pyMap.get(k) || 0, targetQ: Number(r.target_quarter || 0), openOrder: Number(r.open_order || 0), picking: Number(r.picking || 0), premioQ: Number(r.target_premio_q || 0), premioYear: Number(r.target_premio_year || 0) };
      const ag = agMap.get(r.agent_name) || { key: r.agent_name, label: r.agent_name, monthRev: 0, ytd: 0, pyYtd: 0, targetQ: 0, openOrder: 0, picking: 0, premioQ: 0, premioYear: 0 };
      agMap.set(r.agent_name, { ...ag, monthRev: ag.monthRev + it.monthRev, ytd: ag.ytd + it.ytd, pyYtd: ag.pyYtd + it.pyYtd, targetQ: ag.targetQ + it.targetQ, openOrder: ag.openOrder + it.openOrder, picking: ag.picking + it.picking, premioQ: ag.premioQ + it.premioQ, premioYear: ag.premioYear + it.premioYear });
      if (!agentFilter || r.agent_name === agentFilter) allClients.push({ key: r.client_code, label: r.client_name, subLabel: `(${r.client_code})`, ...it });
    });
    const sortGap = (a: SummaryRow, b: SummaryRow) => (a.ytd - a.targetQ) - (b.ytd - b.targetQ);
    const agents = Array.from(agMap.values()).filter(a => (!agentFilter || a.key === agentFilter) && a.label.toLowerCase().includes(agentSearch.toLowerCase())).sort(sortGap);
    const clients = allClients.filter(c => (!clientFilter || c.key === clientFilter) && `${c.label} ${c.subLabel}`.toLowerCase().includes(clientSearch.toLowerCase())).sort(sortGap);
    const active = clientFilter ? allClients.filter(c => c.key === clientFilter) : allClients;
    const totals = active.reduce((a, b) => ({ ...a, monthRev: a.monthRev + b.monthRev, openOrder: a.openOrder + b.openOrder, picking: a.picking + b.picking, ytd: a.ytd + b.ytd, targetQ: a.targetQ + b.targetQ, premioQ: a.premioQ + b.premioQ, premioYear: a.premioYear + b.premioYear }), { monthRev: 0, prevMonthRev, openOrder: 0, picking: 0, ytd: 0, targetQ: 0, premioQ: 0, premioYear: 0 });
    return { totals, agents, clients, chart };
  }, [rows, year, month, agentFilter, clientFilter, agentSearch, clientSearch]);
}
