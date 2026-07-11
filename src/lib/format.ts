const currencySymbols: Record<string, string> = {
  USD: "$", EUR: "\u20AC", GBP: "\u00A3", JPY: "\u00A5", CAD: "CA$",
  AUD: "A$", CHF: "CHF", INR: "\u20B9", MXN: "MX$", BRL: "R$",
  CNY: "\u00A5", KRW: "\u20A9", SEK: "kr", NOK: "kr", DKK: "kr",
  NZD: "NZ$", SGD: "S$", HKD: "HK$", TRY: "\u20BA", ZAR: "R",
};

export function formatCurrency(n: number, currency = "USD"): string {
  const sym = currencySymbols[currency] || currency;
  const formatted = n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${sym}${formatted}`;
}

export function getCurrencySymbol(currency = "USD"): string {
  return currencySymbols[currency] || currency;
}

export const CURRENCIES = [
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "\u20AC" },
  { code: "GBP", name: "British Pound", symbol: "\u00A3" },
  { code: "JPY", name: "Japanese Yen", symbol: "\u00A5" },
  { code: "CAD", name: "Canadian Dollar", symbol: "CA$" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$" },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF" },
  { code: "INR", name: "Indian Rupee", symbol: "\u20B9" },
  { code: "MXN", name: "Mexican Peso", symbol: "MX$" },
  { code: "BRL", name: "Brazilian Real", symbol: "R$" },
  { code: "CNY", name: "Chinese Yuan", symbol: "\u00A5" },
  { code: "KRW", name: "South Korean Won", symbol: "\u20A9" },
  { code: "SEK", name: "Swedish Krona", symbol: "kr" },
  { code: "NOK", name: "Norwegian Krone", symbol: "kr" },
  { code: "DKK", name: "Danish Krone", symbol: "kr" },
  { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$" },
  { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$" },
  { code: "TRY", name: "Turkish Lira", symbol: "\u20BA" },
  { code: "ZAR", name: "South African Rand", symbol: "R" },
];
