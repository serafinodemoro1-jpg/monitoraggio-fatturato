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
    const curr = rows.filter(r => r.year === year && r.month === month);
    const prevM = new Map(rows.filter(r => r.year === year && r.month === month - 1)
      .map(r => [`${r.agent_name}|${r.client_code}`, Number(r.target_quarter || 0)]));
    const pyMap = new Map(rows.filter(r => r.year === year - 1 && r.month === month)
      .map(r => [`${r.agent_name}|${r.client_code}`, Number(r.to_ytd || 0)]));
    const agMap = new Map<string, SummaryRow>();
    const allClients: SummaryRow[] = [];
    curr.forEach(r => {
      const k = `${r.agent_name}|${r.client_code}`, tQ = Number(r.target_quarter || 0);
      const tM = month === 1 ? tQ : Math.max(0, tQ - (prevM.get(k) || 0));
      const it = { monthRev: Number(r.to_month || 0), monthTarget: tM, ytd: Number(r.to_ytd || 0), pyYtd: pyMap.get(k) || 0, targetQ: tQ, openOrder: Number(r.open_order || 0), picking: Number(r.picking || 0), premioQ: Number(r.target_premio_q || 0), premioYear: Number(r.target_premio_year || 0) };
      const ag = agMap.get(r.agent_name) || { key: r.agent_name, label: r.agent_name, monthRev: 0, monthTarget: 0, ytd: 0, pyYtd: 0, targetQ: 0, openOrder: 0, picking: 0, premioQ: 0, premioYear: 0 };
      agMap.set(r.agent_name, { ...ag, monthRev: ag.monthRev + it.monthRev, monthTarget: ag.monthTarget + it.monthTarget, ytd: ag.ytd + it.ytd, pyYtd: ag.pyYtd + it.pyYtd, targetQ: ag.targetQ + it.targetQ, openOrder: ag.openOrder + it.openOrder, picking: ag.picking + it.picking, premioQ: ag.premioQ + it.premioQ, premioYear: ag.premioYear + it.premioYear });
      if (!agentFilter || r.agent_name === agentFilter) allClients.push({ key: r.client_code, label: r.client_name, subLabel: `(${r.client_code})`, ...it });
    });
    const sortGap = (a: SummaryRow, b: SummaryRow) => (a.ytd - a.targetQ) - (b.ytd - b.targetQ);
    const agents = Array.from(agMap.values()).filter(a => (!agentFilter || a.key === agentFilter) && a.label.toLowerCase().includes(agentSearch.toLowerCase())).sort(sortGap);
    const clients = allClients.filter(c => (!clientFilter || c.key === clientFilter) && `${c.label} ${c.subLabel}`.toLowerCase().includes(clientSearch.toLowerCase())).sort(sortGap);
    const active = clientFilter ? allClients.filter(c => c.key === clientFilter) : allClients;
    const totals = active.reduce((a, b) => ({ monthRev: a.monthRev + b.monthRev, monthTarget: a.monthTarget + b.monthTarget, ytd: a.ytd + b.ytd, targetQ: a.targetQ + b.targetQ, premioQ: a.premioQ + b.premioQ, premioYear: a.premioYear + b.premioYear }), { monthRev: 0, monthTarget: 0, ytd: 0, targetQ: 0, premioQ: 0, premioYear: 0 });
    return { totals, agents, clients, chart };
  }, [rows, year, month, agentFilter, clientFilter, agentSearch, clientSearch]);
}
