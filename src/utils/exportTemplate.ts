import * as XLSX from 'xlsx';

const MONTHS = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];

const getHeaders = (m: number) => {
  const qCol = m <= 3 ? 'Obiettivo Q1' : m <= 6 ? 'Obiettivo Q1+Q2' : m <= 9 ? 'Obiettivo Q1+Q2+Q3' : 'Obiettivo Q1+Q2+Q3+Q4';
  return ['Area Manager', 'Agente', 'Cliente', 'Nome', 'TO Month', 'PY Month', 'TO YTD', 'Open order + ZT', 'Picking', 'Obiettivo Mese', qCol];
};

export function downloadExcelTemplate() {
  const wb = XLSX.utils.book_new();
  MONTHS.forEach((name, idx) => {
    const m = idx + 1;
    const qVal = m <= 3 ? 200000 : m <= 6 ? 400000 : m <= 9 ? 600000 : 750000;
    const rows = [
      ['MONITORAGGIO FATTURATO - COMPILARE DALLA RIGA 5 IN POI (NON MODIFICARE LA RIGA 4)'],
      [], [], getHeaders(m),
      ['AREA 3 CENTER', 'DAMA S.R.L.', '5909506', 'FOCARDI E CERBAI EDILIZIA S.R.L.', 15000, 12000, 15000, 12000, 4500, 75000, qVal]
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, name);
  });
  XLSX.writeFile(wb, 'Template_Monitoraggio_Semplificato.xlsx');
}
