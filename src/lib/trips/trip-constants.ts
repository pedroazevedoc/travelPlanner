export const TRIP_STATUSES = [
  "planning",
  "confirmed",
  "ongoing",
  "completed",
  "archived",
] as const

export type TripStatusValue = (typeof TRIP_STATUSES)[number]

export type TripStatusFilter = "all" | TripStatusValue

export interface TripStatusMeta {
  value: TripStatusValue
  label: string
  description: string
  badgeVariant: "default" | "secondary" | "outline"
}

export const TRIP_STATUS_META: Record<TripStatusValue, TripStatusMeta> = {
  planning: {
    value: "planning",
    label: "Planejando",
    description: "Roteiro e reservas ainda em organização",
    badgeVariant: "outline",
  },
  confirmed: {
    value: "confirmed",
    label: "Confirmada",
    description: "Pronta para acontecer nas datas definidas",
    badgeVariant: "secondary",
  },
  ongoing: {
    value: "ongoing",
    label: "Em andamento",
    description: "Viagem acontecendo neste momento",
    badgeVariant: "default",
  },
  completed: {
    value: "completed",
    label: "Concluída",
    description: "Viagem executada e finalizada",
    badgeVariant: "secondary",
  },
  archived: {
    value: "archived",
    label: "Arquivada",
    description: "Guardada apenas para consulta futura",
    badgeVariant: "outline",
  },
}

export const TRIP_STATUS_SELECT_OPTIONS: readonly {
  value: TripStatusValue
  label: string
}[] = TRIP_STATUSES.map((status) => ({
  value: status,
  label: TRIP_STATUS_META[status].label,
}))

export const TRIP_STATUS_FILTER_OPTIONS: readonly {
  value: TripStatusFilter
  label: string
}[] = [
  { value: "all", label: "Todas" },
  ...TRIP_STATUS_SELECT_OPTIONS,
]

export const ITINERARY_CATEGORIES = [
  "flight",
  "accommodation",
  "activity",
  "food",
  "transport",
  "other",
] as const

export type ItineraryCategoryValue = (typeof ITINERARY_CATEGORIES)[number]

export const ITINERARY_CATEGORY_LABELS: Record<ItineraryCategoryValue, string> =
  {
    flight: "Voo",
    accommodation: "Hospedagem",
    activity: "Atividade",
    food: "Gastronomia",
    transport: "Transporte",
    other: "Outro",
  }

export const ITINERARY_CATEGORY_OPTIONS: readonly {
  value: ItineraryCategoryValue
  label: string
}[] = ITINERARY_CATEGORIES.map((category) => ({
  value: category,
  label: ITINERARY_CATEGORY_LABELS[category],
}))

export const EXPENSE_CATEGORIES = [
  "flight",
  "accommodation",
  "food",
  "transport",
  "activity",
  "shopping",
  "other",
] as const

export type ExpenseCategoryValue = (typeof EXPENSE_CATEGORIES)[number]

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategoryValue, string> = {
  flight: "Voo",
  accommodation: "Hospedagem",
  food: "Alimentação",
  transport: "Transporte",
  activity: "Passeios",
  shopping: "Compras",
  other: "Outros",
}

export const EXPENSE_CATEGORY_OPTIONS: readonly {
  value: ExpenseCategoryValue
  label: string
}[] = EXPENSE_CATEGORIES.map((category) => ({
  value: category,
  label: EXPENSE_CATEGORY_LABELS[category],
}))

export function isTripStatusValue(value: string): value is TripStatusValue {
  return (TRIP_STATUSES as readonly string[]).includes(value)
}

export function normalizeTripStatusFilter(
  raw?: string | string[] | null
): TripStatusFilter {
  const value = Array.isArray(raw) ? raw[0] : raw
  if (!value || value === "all") return "all"
  return isTripStatusValue(value) ? value : "all"
}

const shortDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
})

const fullDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

function parseIsoDateToUtc(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  const parsed = new Date(Date.UTC(year, month, day))

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month ||
    parsed.getUTCDate() !== day
  ) {
    return null
  }

  return parsed
}

export function isValidIsoDateString(value: string): boolean {
  return parseIsoDateToUtc(value) !== null
}

/**
 * Formata uma data ISO (`YYYY-MM-DD`) sem deslocamento de fuso horário.
 */
export function formatIsoDate(isoDate: string): string {
  const parsed = parseIsoDateToUtc(isoDate)
  return parsed ? fullDateFormatter.format(parsed) : isoDate
}

/**
 * Formata um intervalo de datas ISO (`YYYY-MM-DD`) em `pt-BR`.
 */
export function formatIsoDateRange(startDate: string, endDate: string): string {
  const start = parseIsoDateToUtc(startDate)
  const end = parseIsoDateToUtc(endDate)

  if (!start || !end) {
    return `${startDate} – ${endDate}`
  }

  if (startDate === endDate) {
    return fullDateFormatter.format(start)
  }

  if (start.getUTCFullYear() === end.getUTCFullYear()) {
    return `${shortDateFormatter.format(start)} – ${fullDateFormatter.format(end)}`
  }

  return `${fullDateFormatter.format(start)} – ${fullDateFormatter.format(end)}`
}

/**
 * Calcula a duração inclusiva em dias entre duas datas ISO (`YYYY-MM-DD`).
 */
export function calculateTripDays(startDate: string, endDate: string): number {
  const start = parseIsoDateToUtc(startDate)
  const end = parseIsoDateToUtc(endDate)

  if (!start || !end) return 1

  const diffMs = end.getTime() - start.getTime()
  const days = Math.floor(diffMs / 86_400_000) + 1
  return Math.max(1, days)
}
