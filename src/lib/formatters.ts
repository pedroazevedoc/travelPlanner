const brlCurrencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

/**
 * Formata valores monetários em centavos para Real brasileiro (R$).
 */
export function formatCurrencyFromCents(amountInCents: number): string {
  return brlCurrencyFormatter.format(amountInCents / 100)
}
