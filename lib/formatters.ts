export function formatCurrency(
  amount: number,
  currency: Intl.NumberFormatOptions["currency"] = "KES",
  locale: Intl.LocalesArgument = "en-KE"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}
