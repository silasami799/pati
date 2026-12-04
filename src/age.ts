export function isoFromDate(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

export function todayISO() {
  return isoFromDate(new Date());
}

export function addDaysISO(iso: string, n: number) {
  const p = iso.split('-');
  const d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + n);
  return isoFromDate(d);
}

export function daysBetween(aISO: string, bISO: string) {
  const a = aISO.split('-');
  const b = bISO.split('-');
  const t1 = Date.UTC(Number(a[0]), Number(a[1]) - 1, Number(a[2]));
  const t2 = Date.UTC(Number(b[0]), Number(b[1]) - 1, Number(b[2]));
  return Math.round((t2 - t1) / 86400000);
}

// "GG.AA.YYYY" yazıyı gerçek bir tarihse "YYYY-AA-GG" yapar, değilse null döner
export function parseDate(text: string): string | null {
  const m = text.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (!m) return null;
  const dd = m[1];
  const mm = m[2];
  const yyyy = m[3];
  const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  if (
    d.getFullYear() !== Number(yyyy) ||
    d.getMonth() !== Number(mm) - 1 ||
    d.getDate() !== Number(dd)
  ) {
    return null;
  }
  return yyyy + '-' + mm + '-' + dd;
}

// "YYYY-AA-GG" -> "GG.AA.YYYY"
export function formatDate(iso: string) {
  const parts = iso.split('-');
  return parts[2] + '.' + parts[1] + '.' + parts[0];
}

// Doğum tarihinden yaş yazısı. Geçersiz ya da gelecek tarihte boş döner.
export function ageText(birth: string | null): string {
  if (!birth) return '';
  const iso = parseDate(birth);
  if (!iso) return '';
  const p = iso.split('-');
  const year = Number(p[0]);
  const month = Number(p[1]);
  const day = Number(p[2]);
  const now = new Date();
  let months =
    (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month);
  if (now.getDate() < day) months -= 1;
  if (months < 0) return '';
  const y = Math.floor(months / 12);
  const mo = months % 12;
  if (y === 0) return mo + ' aylık';
  if (mo === 0) return y + ' yaşında';
  return y + ' yaş ' + mo + ' ay';
}