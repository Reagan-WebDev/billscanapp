export const fmtShort = (n) =>
  `KES ${Number(n).toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const nowStr = () =>
  new Date().toLocaleString('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

export const uid = () => Math.random().toString(36).slice(2);
