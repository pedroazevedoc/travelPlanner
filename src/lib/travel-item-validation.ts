export const SUPPORTED_CURRENCIES = ["BRL", "USD", "EUR", "GBP"] as const
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number]

export const CURRENCY_OPTIONS: readonly {
  value: SupportedCurrency
  label: string
}[] = [
  { value: "BRL", label: "Real brasileiro (BRL - R$)" },
  { value: "USD", label: "Dólar americano (USD - US$)" },
  { value: "EUR", label: "Euro (EUR - €)" },
  { value: "GBP", label: "Libra esterlina (GBP - £)" },
]

export const TRAVEL_ITEM_TYPES = [
  "destination",
  "accommodation",
  "activity",
  "package",
] as const
export type TravelItemCategory = (typeof TRAVEL_ITEM_TYPES)[number]

export const TRAVEL_ITEM_TYPE_LABELS: Record<TravelItemCategory, string> = {
  destination: "Destino",
  accommodation: "Hospedagem",
  activity: "Experiência",
  package: "Pacote",
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export interface ValidatedCatalogItemInput {
  slug: string
  title: string
  subtitle: string | null
  imageUrl: string | null
  itemType: TravelItemCategory
  priceInCents: number
  currency: SupportedCurrency
  location: {
    name: string
    city: string | null
    country: string | null
  }
}

export function isSupportedCurrency(value: string): value is SupportedCurrency {
  return (SUPPORTED_CURRENCIES as readonly string[]).includes(value)
}

export function isTravelItemCategory(
  value: string
): value is TravelItemCategory {
  return (TRAVEL_ITEM_TYPES as readonly string[]).includes(value)
}

export function sanitizeHttpsImageUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null
  const trimmed = rawUrl.trim()
  if (!trimmed) return null

  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === "https:" ? parsed.toString() : null
  } catch {
    return null
  }
}

export function validateCatalogItemInput(
  raw: Partial<ValidatedCatalogItemInput>
): { ok: true; data: ValidatedCatalogItemInput } | { ok: false; error: string } {
  const slug = raw.slug?.trim().toLowerCase() ?? ""
  if (!slug || slug.length > 80 || !SLUG_PATTERN.test(slug)) {
    return { ok: false, error: "Identificador do item inválido." }
  }

  const title = raw.title?.trim() ?? ""
  if (title.length < 2 || title.length > 140) {
    return { ok: false, error: "Título do item inválido." }
  }

  const subtitle = raw.subtitle?.trim() ? raw.subtitle.trim().slice(0, 200) : null
  const imageUrl = sanitizeHttpsImageUrl(raw.imageUrl)

  const itemType = raw.itemType ?? "destination"
  if (!isTravelItemCategory(itemType)) {
    return { ok: false, error: "Categoria do item inválida." }
  }

  const priceInCents = raw.priceInCents ?? -1
  if (
    typeof priceInCents !== "number" ||
    !Number.isInteger(priceInCents) ||
    priceInCents < 0 ||
    priceInCents > 100_000_000
  ) {
    return { ok: false, error: "Valor do item inválido." }
  }

  const currency = raw.currency ?? "BRL"
  if (!isSupportedCurrency(currency)) {
    return { ok: false, error: "Moeda selecionada não é suportada." }
  }

  const locationName = raw.location?.name?.trim() || title
  const city = raw.location?.city?.trim() || null
  const country = raw.location?.country?.trim() || null

  return {
    ok: true,
    data: {
      slug,
      title,
      subtitle,
      imageUrl,
      itemType,
      priceInCents,
      currency,
      location: {
        name: locationName.slice(0, 140),
        city: city ? city.slice(0, 100) : null,
        country: country ? country.slice(0, 100) : null,
      },
    },
  }
}
