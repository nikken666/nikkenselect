/** Money is stored in sen (RM 1 = 100). */
export const rm = (sen: number) =>
  'RM ' + (sen / 100).toLocaleString('en-MY', { minimumFractionDigits: sen % 100 ? 2 : 0, maximumFractionDigits: 2 });
