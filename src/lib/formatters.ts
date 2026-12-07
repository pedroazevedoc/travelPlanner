import {
  isSupportedCurrency,
  type SupportedCurrency,
} from "@/lib/travel-item-validation"

const currencyFormatters: Record<SupportedCurrency, Intl.NumberFormat> = {
  BRL: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }),
  USD: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD" }),
  EUR: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "EUR" }),
  GBP: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "GBP" }),
}

/**
 * Formata valores monetários em centavos de acordo com a moeda informada (padrão BRL).
 */
export function formatCurrencyFromCents(
  amountInCents: number,
  currency: string = "BRL"
): string {
  const safeCurrency: SupportedCurrency = isSupportedCurrency(currency)
    ? currency
    : "BRL"

  return currencyFormatters[safeCurrency].format(amountInCents / 100)
}
