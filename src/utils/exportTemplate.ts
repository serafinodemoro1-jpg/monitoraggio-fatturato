import * as XLSX from 'xlsx';

const MONTHS = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];

const getHeaders = (m: number) => {
  const qCol = m <= 3 ? 'Obiettivo Q1' : m <= 6 ? 'Obiettivo Q1+Q2' : m <= 9 ? 'Obiettivo Q1+Q2+Q3' : 'Obiettivo Q1+Q2+Q3+Q4';
  return [
    'Area Manager', 'Agente', 'Cliente', 'Nome', 'TO YTD', 'TO Month', 'PY Month', 'Open order + ZT', 'Picking',
    'Obiettivo Mese', qCol, "Obiettivo'27", 'Forecast', 'Obiettivo premio Q', 'Obiettivo premio 2027',
    'Wallpaint', 'Facade', 'Lacquers', 'Light Protective Coatings', 'LIC', 'ETICS', 'Extra Budget', 'Pipeline Attiva'
  ];
};

export function downloadExcelTemplate() {
  const wb = XLSX.utils.book_new();
  MONTHS.forEach((name, idx) => {
    const m = idx + 1;
    const rows = [
      ['MONITORAGGIO FATTURATO - COMPILARE DALLA RIGA 5 IN POI (NON MODIFICARE I NOMI DELLE COLONNE IN RIGA 4)'],
      [], [], getHeaders(m),
      ['AREA 3 CENTER', 'DAMA S.R.L.', '5909506', 'FOCARDI E CERBAI EDILIZIA S.R.L.', 150000, 25000, 22000, 12000, 4500, 30000, 180000, 750000, 760000, 190000, 800000, 50000, 30000, 20000, 15000, 10000, 25000, 5000, 40000]
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, name);
  });
  XLSX.writeFile(wb, 'Template_Monitoraggio_Fatturato.xlsx');
}
