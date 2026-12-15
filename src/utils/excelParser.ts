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

const findTargetQ = (headers: any[], row: any[]): number => {
  for (const p of ['obiettivo q1', 'obiettivo q', 'target q', 'budget q']) {
    const idx = colIdx(headers, p);
    if (idx !== -1 && toNum(row[idx]) > 0) return toNum(row[idx]);
  }
  return 0;
};

export interface ParsedRow {
  year: number; month: number; area_name: string; agent_name: string; client_code: string; client_name: string;
  to_ytd: number; to_month: number; py_month: number; open_order: number; picking: number; target_month: number;
  target_quarter: number; target_year: number; forecast: number; target_premio_q: number; target_premio_year: number;
  wallpaint: number; facade: number; lacquers: number; light_protective: number;
  lic: number; etics: number; extra_budget: number; pipeline_attiva: number;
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
    raw.slice(hIdx + 1).forEach(r => {
      const rawCode = String(r[iCode] || '').trim(), rawName = String(r[iName] || '').trim();
      const agent = (String(r[iAgent] || '').trim() || 'DIREZIONALE / NON ASSEGNATO').toUpperCase();
      const code = rawCode || rawName;
      if (!code || code.toLowerCase().startsWith('totale') || rawName.toLowerCase().startsWith('totale')) return;
      if (rawCode && rawName && rawName !== rawCode) names.set(rawCode, rawName);
      const key = `${monthNum}|${agent}|${code}`, p = agg.get(key);
      const val = (pref: string) => toNum(r[colIdx(h, pref)]);
      agg.set(key, {
        year, month: monthNum, area_name: (String(r[iArea] || '').trim() || 'NON ASSEGNATA').toUpperCase(),
        agent_name: agent, client_code: code, client_name: rawName || names.get(code) || p?.client_name || code,
        to_ytd: (p?.to_ytd || 0) + val('to ytd'), to_month: (p?.to_month || 0) + val('to month'),
        py_month: (p?.py_month || 0) + val('py month'), open_order: (p?.open_order || 0) + val('open order'),
        picking: (p?.picking || 0) + val('picking'), target_month: (p?.target_month || 0) + (val('obiettivo mese') || val('target mese')),
        target_quarter: (p?.target_quarter || 0) + findTargetQ(h, r), target_year: (p?.target_year || 0) + val('obiettivo\''),
        forecast: (p?.forecast || 0) + val('forecast'), target_premio_q: (p?.target_premio_q || 0) + val('obiettivo premio q'),
        target_premio_year: (p?.target_premio_year || 0) + val('obiettivo premio 20'), wallpaint: (p?.wallpaint || 0) + val('wallpaint'),
        facade: (p?.facade || 0) + val('facade'), lacquers: (p?.lacquers || 0) + val('lacquers'),
        light_protective: (p?.light_protective || 0) + val('light protective'), lic: (p?.lic || 0) + val('lic'),
        etics: (p?.etics || 0) + val('etics'), extra_budget: (p?.extra_budget || 0) + val('extra budget'),
        pipeline_attiva: (p?.pipeline_attiva || 0) + val('pipeline')
      });
    });
  });
  return Array.from(agg.values()).map(r => ({ ...r, client_name: r.client_name || names.get(r.client_code) || r.client_code }));
}
