import { useMemo } from 'react';
import { SummaryRow } from '../components/DrilldownTable';

export function useDashboardData(
  rows: any[], year: number, month: number,
  agentFilter: string, clientFilter: string, agentSearch: string, clientSearch: string
) {
  return useMemo(() => {
    const scopeRows = rows.filter(r =>
      (!agentFilter || r.agent_name === agentFilter) && (!clientFilter || r.client_code === clientFilter)
    );
    const chart = Array.from({ length: month }, (_, i) => i + 1).map(m => ({
      month: m,
      ytd: scopeRows.filter(r => r.year === year && r.month === m).reduce((s, r) => s + Number(r.to_ytd), 0),
      py: scopeRows.filter(r => r.year === year - 1 && r.month === m).reduce((s, r) => s + Number(r.to_ytd), 0),
    }));

    const curr = rows.filter(r => r.year === year && r.month === month);
    const pyMap = new Map(rows.filter(r => r.year === year - 1 && r.month === month)
      .map(r => [`${r.agent_name}|${r.client_code}`, Number(r.to_ytd || 0)]));

    const agentsMap = new Map<string, SummaryRow>();
    const allClients: SummaryRow[] = [];
    curr.forEach(r => {
      const k = `${r.agent_name}|${r.client_code}`;
      const item = { monthRev: Number(r.to_month || 0), monthTarget: 0, ytd: Number(r.to_ytd || 0), pyYtd: pyMap.get(k) || 0, targetQ: Number(r.target_quarter || 0) };
      const ag = agentsMap.get(r.agent_name) || { key: r.agent_name, label: r.agent_name, monthRev: 0, monthTarget: 0, ytd: 0, pyYtd: 0, targetQ: 0 };
      agentsMap.set(r.agent_name, { ...ag, monthRev: ag.monthRev + item.monthRev, ytd: ag.ytd + item.ytd, pyYtd: ag.pyYtd + item.pyYtd, targetQ: ag.targetQ + item.targetQ });
      if (!agentFilter || r.agent_name === agentFilter) {
        allClients.push({ key: r.client_code, label: r.client_name, subLabel: `(${r.client_code})`, ...item });
      }
    });

    const sortGap = (a: SummaryRow, b: SummaryRow) => (a.ytd - a.targetQ) - (b.ytd - b.targetQ);
    const agents = Array.from(agentsMap.values()).filter(a => a.label.toLowerCase().includes(agentSearch.toLowerCase())).sort(sortGap);
    const clients = allClients.filter(c => `${c.label} ${c.subLabel}`.toLowerCase().includes(clientSearch.toLowerCase())).sort(sortGap);
    const activeList = clientFilter ? allClients.filter(c => c.key === clientFilter) : allClients;
    const totals = activeList.reduce((a, b) => ({ monthRev: a.monthRev + b.monthRev, ytd: a.ytd + b.ytd, pyYtd: a.pyYtd + b.pyYtd, targetQ: a.targetQ + b.targetQ }), { monthRev: 0, ytd: 0, pyYtd: 0, targetQ: 0 });
    return { totals, agents, clients, chart };
  }, [rows, year, month, agentFilter, clientFilter, agentSearch, clientSearch]);
}
