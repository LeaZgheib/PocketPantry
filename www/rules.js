export const threshold = 4;
export const locations = ['Fridge', 'Freezer', 'Pantry'];
export function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
export function daysLeft(expiry, today = localDate()) {
  // ISO-only dates are interpreted at UTC midnight, avoiding 23/25-hour local days.
  return (Date.parse(expiry) - Date.parse(today)) / 86400000;
}
export function status(days) {
  if (days < 0) return 'Expired';
  return days <= threshold ? 'Soon' : 'OK';
}
export function relative(days) {
  if (!days) return 'today';
  const period = Math.abs(days) + (Math.abs(days) === 1 ? ' day' : ' days');
  return days < 0 ? period + ' ago' : 'in ' + period;
}
export function sorted(items) {
  return [...items].sort((a,b) => a.expiry.localeCompare(b.expiry) || a.name.localeCompare(b.name,'en',{sensitivity:'base'}));
}
