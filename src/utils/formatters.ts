export const formatEur = (val: number) =>
  new Intl.NumberFormat('it-IT', {
    style: 'currency', currency: 'EUR', maximumFractionDigits: 0
  }).format(val || 0);

export const formatPerc = (val: number) =>
  `${val >= 0 ? '+' : ''}${val.toFixed(1)}%`;

export function formatGap(actual: number, target: number) {
  const diff = actual - target;
  if (diff >= 0) {
    return { text: `Obiettivo raggiunto +${formatEur(diff)}`, ok: true };
  }
  return { text: `Mancano ${formatEur(Math.abs(diff))}`, ok: false };
}

export const MONTHS = [
  'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
  'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
];
