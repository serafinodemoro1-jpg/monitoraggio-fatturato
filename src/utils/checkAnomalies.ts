import { supabase } from '../lib/supabaseClient';

export interface DiffReport {
  missingAgents: string[];
  newClients: { code: string; name: string; agent: string }[];
  reassigned: { code: string; name: string; oldAgent: string; newAgent: string }[];
}

export async function checkExcelAnomalies(parsed: any[], year: number): Promise<DiffReport> {
  const { data: profiles } = await supabase.from('profiles').select('full_name');
  const { data: existing } = await supabase
    .from('monthly_reports')
    .select('client_code, client_name, agent_name')
    .eq('year', year);

  const validAgents = new Set<string>([
    ...(profiles?.map(p => p.full_name?.trim().toLowerCase()) || []),
    ...(existing?.map(e => e.agent_name?.trim().toLowerCase()) || []),
  ]);
  const clientMap = new Map(existing?.map(r => [r.client_code, r.agent_name]));

  const missingAgents = new Set<string>();
  const newClients = new Map<string, any>();
  const reassigned = new Map<string, any>();

  for (const r of parsed) {
    const agKey = r.agent_name?.trim().toLowerCase();
    if (agKey && !validAgents.has(agKey)) missingAgents.add(r.agent_name.trim());
    if (!clientMap.has(r.client_code)) {
      newClients.set(r.client_code, { code: r.client_code, name: r.client_name, agent: r.agent_name });
    } else if (clientMap.get(r.client_code)?.trim().toLowerCase() !== agKey) {
      reassigned.set(r.client_code, { code: r.client_code, name: r.client_name, oldAgent: clientMap.get(r.client_code), newAgent: r.agent_name });
    }
  }
  return { missingAgents: [...missingAgents], newClients: [...newClients.values()], reassigned: [...reassigned.values()] };
}
