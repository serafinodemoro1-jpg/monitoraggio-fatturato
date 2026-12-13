import { useMemo } from 'react';
import { SummaryRow } from '../components/DrilldownTable';

export function useDashboardData(rows: any[], year: number, month: number, agentFilter: string) {
  return useMemo(() => {
    const curr = rows.filter(r => r.year === year && r.month === month);
    const pyMap = new Map(rows.filter(r => r.year === year - 1 && r.month === month)
      .map(r => [`${r.agent_name}|${r.client_code}`, Number(r.to_ytd || 0)]));

    const chart = Array.from({ length: month }, (_, i) => i + 1).map(m => ({
      month: m,
      ytd: rows.filter(r => r.year === year && r.month === m).reduce((s, r) => s + Number(r.to_ytd), 0),
      py: rows.filter(r => r.year === year - 1 && r.month === m).reduce((s, r) => s + Number(r.to_ytd), 0),
    }));

    const agentsMap = new Map<string, SummaryRow>();
    const clients: SummaryRow[] = [];

    curr.forEach(r => {
      const k = `${r.agent_name}|${r.client_code}`;
      const tQ = Number(r.target_quarter || 0);
      const tM = Number(r.target_month || tQ);
      const item = { monthRev: Number(r.to_month || 0), monthTarget: tM, ytd: Number(r.to_ytd || 0), pyYtd: pyMap.get(k) || 0, targetQ: tQ };
      const ag = agentsMap.get(r.agent_name) || { key: r.agent_name, label: r.agent_name, monthRev: 0, monthTarget: 0, ytd: 0, pyYtd: 0, targetQ: 0 };
      agentsMap.set(r.agent_name, { ...ag, monthRev: ag.monthRev + item.monthRev, monthTarget: ag.monthTarget + item.monthTarget, ytd: ag.ytd + item.ytd, pyYtd: ag.pyYtd + item.pyYtd, targetQ: ag.targetQ + item.targetQ });
      if (!agentFilter || r.agent_name === agentFilter) {
        clients.push({ key: k, label: r.client_name, subLabel: `(${r.client_code})`, ...item });
      }
    });

    const sortByGap = (a: SummaryRow, b: SummaryRow) => (a.ytd - a.targetQ) - (b.ytd - b.targetQ);
    const agents = Array.from(agentsMap.values()).sort(sortByGap);
    clients.sort(sortByGap);
    const totals = agents.reduce((a, b) => ({ monthRev: a.monthRev + b.monthRev, monthTarget: a.monthTarget + b.monthTarget, ytd: a.ytd + b.ytd, pyYtd: a.pyYtd + b.pyYtd, targetQ: a.targetQ + b.targetQ }), { monthRev: 0, monthTarget: 0, ytd: 0, pyYtd: 0, targetQ: 0 });
    return { totals, agents, clients, chart };
  }, [rows, year, month, agentFilter]);
}
