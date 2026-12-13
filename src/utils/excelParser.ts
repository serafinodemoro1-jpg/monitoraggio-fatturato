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

const findCol = (row: Record<string, unknown>, prefix: string) => {
  const k = Object.keys(row).find(key => key.trim().toLowerCase().startsWith(prefix.toLowerCase()));
  return k ? row[k] : undefined;
};

const findVal = (row: Record<string, unknown>, prefix: string): number => toNum(findCol(row, prefix));

const findText = (row: Record<string, unknown>, prefixes: string[]): string => {
  for (const p of prefixes) {
    const v = findCol(row, p);
    if (v !== undefined && String(v).trim() !== '' && String(v).trim() !== '0') return String(v).trim();
  }
  return '';
};

export interface ParsedRow {
  year: number; month: number; area_name: string; agent_name: string; client_code: string; client_name: string;
  to_ytd: number; to_month: number; open_order: number; picking: number;
  target_quarter: number; target_year: number; forecast: number; target_premio_q: number; target_premio_year: number;
}
export function parseExcelWorkbook(buffer: ArrayBuffer, year: number): ParsedRow[] {
  const wb = XLSX.read(buffer, { type: 'array' });
  const agg = new Map<string, ParsedRow>();
  let debugShown = false;

  wb.SheetNames.forEach(sheetName => {
    const monthNum = detectMonth(sheetName);
    if (!monthNum) return;
    const raw = XLSX.utils.sheet_to_json<any[]>(wb.Sheets[sheetName], { header: 1, defval: '' });
    const headerIdx = raw.findIndex(r => r.some(c => String(c).trim().toLowerCase() === 'cliente'));
    if (headerIdx === -1) return;

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[sheetName], { range: headerIdx, defval: 0 });
    if (!debugShown && rows.length > 0) { alert('Colonne lette: ' + Object.keys(rows[0]).join(' | ')); debugShown = true; }
    rows.forEach(r => {
      const code = findText(r, ['Cliente', 'Cod']);
      const agent = findText(r, ['Agente']);
      if (!code || !agent || code.toLowerCase().includes('totale')) return;

      const key = `${monthNum}|${agent}|${code}`;
      const prev = agg.get(key);
      const cName = findText(r, ['Nome', 'Ragione', 'Descrizione', 'Cliente Nome']) || prev?.client_name || code;
      agg.set(key, {
        year, month: monthNum, area_name: findText(r, ['Area Manager', 'Area']),
        agent_name: agent, client_code: code, client_name: cName,
        to_ytd: (prev?.to_ytd || 0) + findVal(r, 'TO YTD'),
        to_month: (prev?.to_month || 0) + findVal(r, 'TO Month'),
        open_order: (prev?.open_order || 0) + findVal(r, 'Open order'),
        picking: (prev?.picking || 0) + findVal(r, 'Picking'),
        target_quarter: (prev?.target_quarter || 0) + findVal(r, 'Obiettivo Q1'),
        target_year: (prev?.target_year || 0) + findVal(r, 'OBIETTIVO'),
        forecast: (prev?.forecast || 0) + findVal(r, 'Forecast'),
        target_premio_q: (prev?.target_premio_q || 0) + findVal(r, 'Obiettivo premio Q'),
        target_premio_year: (prev?.target_premio_year || 0) + findVal(r, 'Obiettivo premio 20')
      });
    });
  });
  return Array.from(agg.values());
}
