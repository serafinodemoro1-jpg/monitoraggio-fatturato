import { useMemo } from 'react';
import { SummaryRow } from '../components/DrilldownTable';

export function useDashboardData(rows: any[], year: number, month: number, agentFilter: string) {
  return useMemo(() => {
    const curr = rows.filter(r => r.year === year && r.month === month);
    const prevMap = new Map(
      rows.filter(r => r.year === year - 1 && r.month === month)
        .map(r => [r.client_code, Number(r.to_ytd || 0)])
    );

    const chart = Array.from({ length: month }, (_, i) => i + 1).map(m => ({
      month: m,
      ytd: rows.filter(r => r.year === year && r.month === m).reduce((s, r) => s + Number(r.to_ytd), 0),
      py: rows.filter(r => r.year === year - 1 && r.month === m).reduce((s, r) => s + Number(r.to_ytd), 0),
    }));

    const agentsMap = new Map<string, SummaryRow>();
    const clients: SummaryRow[] = [];

    curr.forEach(r => {
      const py = prevMap.get(r.client_code) || 0;
      const item = { ytd: Number(r.to_ytd), pyYtd: py, targetQ: Number(r.target_quarter), targetYear: Number(r.target_year) };
      const ag = agentsMap.get(r.agent_name) || { key: r.agent_name, label: r.agent_name, ytd: 0, pyYtd: 0, targetQ: 0, targetYear: 0 };
      agentsMap.set(r.agent_name, { ...ag, ytd: ag.ytd + item.ytd, pyYtd: ag.pyYtd + py, targetQ: ag.targetQ + item.targetQ, targetYear: ag.targetYear + item.targetYear });
      if (!agentFilter || r.agent_name === agentFilter) {
        clients.push({ key: r.client_code, label: r.client_name, subLabel: `(${r.client_code})`, ...item });
      }
    });

    const agents = Array.from(agentsMap.values());
    const totals = agents.reduce((a, b) => ({ ytd: a.ytd + b.ytd, pyYtd: a.pyYtd + b.pyYtd, targetQ: a.targetQ + b.targetQ, targetYear: a.targetYear + b.targetYear }), { ytd: 0, pyYtd: 0, targetQ: 0, targetYear: 0 });
    return { totals, agents, clients, chart };
  }, [rows, year, month, agentFilter]);
}
