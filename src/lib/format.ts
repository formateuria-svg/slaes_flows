export const eur = (n: number) =>
new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0
}).format(n);

export const eur2 = (n: number) =>
new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2
}).format(n);

export const num = (n: number) => new Intl.NumberFormat('fr-FR').format(n);

export const dateFR = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return iso;
  }
};

export const dateShort = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit'
    });
  } catch {
    return iso;
  }
};

export const relativeFR = (iso: string) => {
  const d = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.round((d - now) / (1000 * 60 * 60 * 24));
  const rtf = new Intl.RelativeTimeFormat('fr-FR', { numeric: 'auto' });
  if (Math.abs(diff) < 1) return "aujourd'hui";
  return rtf.format(diff, 'day');
};

export const initials = (name: string) =>
name.
split(' ').
map((p) => p[0]).
slice(0, 2).
join('').
toUpperCase();

export const uid = () => Math.random().toString(36).slice(2, 10);