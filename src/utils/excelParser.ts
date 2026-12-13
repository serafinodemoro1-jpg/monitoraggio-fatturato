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

export interface ParsedRow {
  year: number; month: number; area_name: string; agent_name: string; client_code: string; client_name: string;
  to_ytd: number; to_month: number; open_order: number; picking: number;
  target_quarter: number; target_year: number; forecast: number; target_premio_q: number; target_premio_year: number;
}
export function parseExcelWorkbook(buffer: ArrayBuffer, year: number): ParsedRow[] {
  const wb = XLSX.read(buffer, { type: 'array' });
  const agg = new Map<string, ParsedRow>(), names = new Map<string, string>();

  wb.SheetNames.forEach(sheetName => {
    const monthNum = detectMonth(sheetName);
    if (!monthNum) return;
    const raw = XLSX.utils.sheet_to_json<any[]>(wb.Sheets[sheetName], { header: 1, defval: '' });
    const hIdx = raw.findIndex(r => r.some(c => String(c).trim().toLowerCase() === 'cliente'));
    if (hIdx === -1) return;

    const h = raw[hIdx], iCode = colIdx(h, 'cliente'), iAgent = colIdx(h, 'agente'), iArea = colIdx(h, 'area');
    const iName = colIdx(h, 'nome') !== -1 ? colIdx(h, 'nome') : iCode + 1;
    const iYtd = colIdx(h, 'to ytd'), iMonth = colIdx(h, 'to month'), iOpen = colIdx(h, 'open order');
    const iPick = colIdx(h, 'picking'), iTq = colIdx(h, 'obiettivo q1'), iTy = colIdx(h, 'obiettivo\'');
    const iFor = colIdx(h, 'forecast'), iPq = colIdx(h, 'obiettivo premio q'), iPy = colIdx(h, 'obiettivo premio 20');

    raw.slice(hIdx + 1).forEach(r => {
      const rawCode = String(r[iCode] || '').trim(), rawName = String(r[iName] || '').trim();
      const agent = (String(r[iAgent] || '').trim() || 'DIREZIONALE / NON ASSEGNATO').toUpperCase();
      const area = (String(r[iArea] || '').trim() || 'NON ASSEGNATA').toUpperCase();
      const code = rawCode || rawName;
      if (!code || code.toLowerCase().startsWith('totale') || rawName.toLowerCase().startsWith('totale')) return;
      if (rawCode && rawName && rawName !== rawCode) names.set(rawCode, rawName);
      const key = `${monthNum}|${agent}|${code}`, prev = agg.get(key);
      agg.set(key, {
        year, month: monthNum, area_name: area, agent_name: agent,
        client_code: code, client_name: rawName || names.get(code) || prev?.client_name || code,
        to_ytd: (prev?.to_ytd || 0) + toNum(r[iYtd]), to_month: (prev?.to_month || 0) + toNum(r[iMonth]),
        open_order: (prev?.open_order || 0) + toNum(r[iOpen]), picking: (prev?.picking || 0) + toNum(r[iPick]),
        target_quarter: (prev?.target_quarter || 0) + toNum(r[iTq]), target_year: (prev?.target_year || 0) + toNum(r[iTy]),
        forecast: (prev?.forecast || 0) + toNum(r[iFor]), target_premio_q: (prev?.target_premio_q || 0) + toNum(r[iPq]),
        target_premio_year: (prev?.target_premio_year || 0) + toNum(r[iPy])
      });
    });
  });
  return Array.from(agg.values()).map(r => ({ ...r, client_name: r.client_name || names.get(r.client_code) || r.client_code }));
}
