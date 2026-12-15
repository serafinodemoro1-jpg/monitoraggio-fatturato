import * as XLSX from 'xlsx';

const MONTHS = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];

const HEADERS = [
  'Area Manager', 'Agente', 'Cliente', 'Nome', 'Obiettivo premio Q', 'Obiettivo premio Anno',
  'Wallpaint', 'Facade', 'Lacquers', 'Light Protective Coatings', 'LIC', 'ETICS', 'Extra Budget', 'Pipeline Attiva'
];

export function downloadPrizesTemplate() {
  const wb = XLSX.utils.book_new();
  MONTHS.forEach(name => {
    const rows = [
      ['PREMI AGENTI E AREA MANAGER - COMPILARE DALLA RIGA 5 IN POI (NON MODIFICARE LA RIGA 4)'],
      [], [], HEADERS,
      ['AREA 3 CENTER', 'DAMA S.R.L.', '5909506', 'FOCARDI E CERBAI EDILIZIA S.R.L.', 20000, 750000, 50000, 30000, 20000, 15000, 10000, 25000, 5000, 40000]
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, name);
  });
  XLSX.writeFile(wb, 'Template_Premi_Agenti_AreaManager.xlsx');
}

