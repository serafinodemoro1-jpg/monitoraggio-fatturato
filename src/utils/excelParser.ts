import * as XLSX from 'xlsx';

const MONTHS_MAP: Record<string, number> = {
  gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6,
  luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12
};

const toNum = (val: unknown): number => {
  if (typeof val === 'number') return val;
  if (!val || val === '-') return 0;
  const cleaned = String(val).replace(/\./g, '').replace(',', '.').trim();
  return parseFloat(cleaned) || 0;
};

const findVal = (row: Record<string, unknown>, startsWith: string): number => {
  const key = Object.keys(row).find(k =>
    k.trim().toLowerCase().startsWith(startsWith.toLowerCase())
  );
  return key ? toNum(row[key]) : 0;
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
    const monthNum = MONTHS_MAP[sheetName.trim().toLowerCase()];
    if (!monthNum) return;

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[sheetName], {
      range: 3, defval: 0
    });

    rows.forEach(r => {
      const code = String(r['Cliente'] || '').trim();
      const agent = String(r['Agente'] || '').trim();
      if (!code || !agent || code.toLowerCase().includes('totale')) return;

      results.push({
        year, month: monthNum,
        area_name: String(r['Area Manager'] || '').trim(),
        agent_name: agent, client_code: code,
        client_name: String(r['Nome'] || '').trim(),
        to_ytd: toNum(r['TO YTD']), to_month: toNum(r['TO Month']),
        open_order: toNum(r['Open order + ZT']), picking: toNum(r['Picking']),
        target_quarter: findVal(r, 'Obiettivo Q1'),
        target_year: findVal(r, 'OBIETTIVO'),
        forecast: toNum(r['Forecast']),
        target_premio_q: findVal(r, 'Obiettivo premio Q'),
        target_premio_year: findVal(r, 'Obiettivo premio 20')
      });
    });
  });
  return results;
}
