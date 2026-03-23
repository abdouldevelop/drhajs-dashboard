/**
 * Convertit des heures decimales en format "Xh YYmin"
 * Ex: 8.5 → "8h 30min", 0.75 → "0h 45min", 12 → "12h 00min"
 */
export function formatDuration(decimalHours) {
  if (decimalHours == null || decimalHours === '' || decimalHours === '-') return '-';
  const num = Number(decimalHours);
  if (isNaN(num)) return '-';
  const h = Math.floor(Math.abs(num));
  const m = Math.round((Math.abs(num) - h) * 60);
  const sign = num < 0 ? '-' : '';
  return `${sign}${h}h ${String(m).padStart(2, '0')}min`;
}
