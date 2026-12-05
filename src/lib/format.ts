export function formatCurrencyCLP(amount: number): string {
  if (!Number.isFinite(amount)) {
    return '$0';
  }

  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const formattedDigits = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return isNegative ? `-$${formattedDigits}` : `$${formattedDigits}`;
}

export function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}
