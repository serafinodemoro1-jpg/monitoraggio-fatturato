import * as XLSX from 'xlsx';

const MONTHS_KEYS: [string, number][] = [
  ['gen', 1], ['feb', 2], ['mar', 3], ['apr', 4], ['mag', 5], ['giu', 6],
  ['lug', 7], ['ago', 8], ['set', 9], ['ott', 10], ['nov', 11], ['dic', 12]
];

const detectMonth = (name: string): number | undefined => {
  const clean = name.trim().toLowerCase();
  return MONTHS_KEYS.find(([prefix]) => clean.startsWith(prefix))?.[1];
};

const toNum = (val: unknown): number => {
  if (typeof val === 'number') return val;
  if (!val || val === '-') return 0;
  return parseFloat(String(val).replace(/\./g, '').replace(',', '.').trim()) || 0;
};

const findVal = (row: Record<string, unknown>, prefix: string): number => {
  const k = Object.keys(row).find(key => key.trim().toLowerCase().startsWith(prefix.toLowerCase()));
  return k ? toNum(row[k]) : 0;
};

export interface ParsedRow {
  year: number; month: number; area_name: string; agent_name: string;
  client_code: string; client_name: string; to_ytd: number; to_month: number;
  open_order: number; picking: number; target_quarter: number;
  target_year: number; forecast: number; target_premio_q: number; target_premio_year: number;
}
export function parseExcelWorkbook(buffer: ArrayBuffer, year: number): ParsedRow[] {
  const wb = XLSX.read(buffer, { type: 'array' });
  const results: ParsedRow[] = [];

  wb.SheetNames.forEach(sheetName => {
    const monthNum = detectMonth(sheetName);
    if (!monthNum) return;

    const raw = XLSX.utils.sheet_to_json<any[]>(wb.Sheets[sheetName], { header: 1, defval: '' });
    const headerIdx = raw.findIndex(r => r.some(c => String(c).trim().toLowerCase() === 'cliente'));
    if (headerIdx === -1) return;

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[sheetName], {
      range: headerIdx, defval: 0
    });

    rows.forEach(r => {
      const code = String(r['Cliente'] || '').trim();
      const agent = String(r['Agente'] || '').trim();
      if (!code || !agent || code.toLowerCase().includes('totale')) return;

      results.push({
        year, month: monthNum,
        area_name: String(r['Area Manager'] || '').trim(),
        agent_name: agent, client_code: code, client_name: String(r['Nome'] || '').trim(),
        to_ytd: toNum(r['TO YTD']), to_month: toNum(r['TO Month']),
        open_order: toNum(r['Open order + ZT']), picking: toNum(r['Picking']),
        target_quarter: findVal(r, 'Obiettivo Q1'), target_year: findVal(r, 'OBIETTIVO'),
        forecast: toNum(r['Forecast']), target_premio_q: findVal(r, 'Obiettivo premio Q'),
        target_premio_year: findVal(r, 'Obiettivo premio 20')
      });
    });
  });
  return results;
}
