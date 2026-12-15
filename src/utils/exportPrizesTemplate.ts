import * as XLSX from 'xlsx';

const MONTHS = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];

const HEADERS = [
  'Area Manager', 'Agente', 'budget annuale', 'Wallpaint', 'Facade',
  'Lacquers', 'Light Protective', 'LIC', 'ETICS', 'Pipeline Attiva'
];

function buildWorkbook(title: string, sampleRow: any[], fileName: string) {
  const wb = XLSX.utils.book_new();
  MONTHS.forEach(name => {
    const rows = [[title], [], [], HEADERS, sampleRow];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, name);
  });
  XLSX.writeFile(wb, fileName);
}

export function downloadAgentPrizesTemplate() {
  buildWorkbook(
    'PREMI AGENTI - COMPILARE DALLA RIGA 5 IN POI (NON MODIFICARE LA RIGA 4)',
    ['AREA 3 CENTER', 'DAMA S.R.L.', 750000, 50000, 30000, 20000, 15000, 10000, 25000, 40000],
    'Template_Premi_Agenti.xlsx'
  );
}

export function downloadAmPrizesTemplate() {
  buildWorkbook(
    'PREMI AREA MANAGER - COMPILARE DALLA RIGA 5 IN POI (NON MODIFICARE LA RIGA 4)',
    ['AREA 3 CENTER', 'AREA MANAGER 3', 2500000, 150000, 90000, 60000, 45000, 30000, 75000, 120000],
    'Template_Premi_AreaManager.xlsx'
  );
}
