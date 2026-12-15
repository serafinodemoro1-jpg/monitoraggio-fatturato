import * as XLSX from 'xlsx';

const MONTHS_KEYS: [string, number][] = [
  ['gen', 1], ['feb', 2], ['mar', 3], ['apr', 4], ['mag', 5], ['giu', 6],
  ['lug', 7], ['ago', 8], ['set', 9], ['ott', 10], ['nov', 11], ['dic', 12]
];

const detectMonth = (name: string): number | undefined =>
  MONTHS_KEYS.find(([p]) => name.trim().toLowerCase().startsWith(p))?.[1];

const toNum = (val: unknown): number => {
  if (typeof val === 'number') return val;
  if (!val || val === '-') return 0;
  return parseFloat(String(val).replace(/\./g, '').replace(',', '.').trim()) || 0;
};

const colIdx = (headers: any[], prefix: string): number =>
  headers.findIndex(h => String(h || '').trim().toLowerCase().startsWith(prefix.toLowerCase()));

export interface PrizeRow {
  year: number; month: number; area_name: string; agent_name: string; client_code: string; client_name: string;
  target_premio_year: number; wallpaint: number; facade: number;
  lacquers: number; light_protective: number; lic: number; etics: number; pipeline_attiva: number;
}
export function parsePrizesWorkbook(buffer: ArrayBuffer, year: number, type: 'agent' | 'am' = 'agent'): PrizeRow[] {
  const wb = XLSX.read(buffer, { type: 'array' });
  const agg = new Map<string, PrizeRow>();
  const code = type === 'am' ? 'PREMI_AM' : 'PREMI_AGENTE';

  wb.SheetNames.forEach(sheetName => {
    const monthNum = detectMonth(sheetName);
    if (!monthNum) return;
    const raw = XLSX.utils.sheet_to_json<any[]>(wb.Sheets[sheetName], { header: 1, defval: '' });
    const hIdx = raw.findIndex(r => r.some(c => String(c).trim().toLowerCase() === 'agente'));
    if (hIdx === -1) return;

    const h = raw[hIdx], iAgent = colIdx(h, 'agente'), iArea = colIdx(h, 'area');
    raw.slice(hIdx + 1).forEach(r => {
      const area = (String(r[iArea] || '').trim() || 'NON ASSEGNATA').toUpperCase();
      const agent = (String(r[iAgent] || '').trim() || area).toUpperCase();
      if (!agent || agent.toLowerCase().startsWith('totale')) return;
      const key = `${monthNum}|${agent}|${code}`, p = agg.get(key);
      const val = (pref: string) => toNum(r[colIdx(h, pref)]);
      agg.set(key, {
        year, month: monthNum, area_name: area, agent_name: agent, client_code: code,
        client_name: type === 'am' ? 'PREMI AREA MANAGER' : 'PREMI AGENTE',
        target_premio_year: (p?.target_premio_year || 0) + val('budget annuale'),
        wallpaint: (p?.wallpaint || 0) + val('wallpaint'), facade: (p?.facade || 0) + val('facade'),
        lacquers: (p?.lacquers || 0) + val('lacquers'), light_protective: (p?.light_protective || 0) + val('light protective'),
        lic: (p?.lic || 0) + val('lic'), etics: (p?.etics || 0) + val('etics'),
        pipeline_attiva: (p?.pipeline_attiva || 0) + val('pipeline')
      });
    });
  });
  return Array.from(agg.values());
}
