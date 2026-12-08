import { z } from "zod"

import { SUPPORTED_CURRENCIES } from "@/lib/travel-item-validation"
import {
  EXPENSE_CATEGORIES,
  ITINERARY_CATEGORIES,
  TRIP_STATUSES,
  isValidIsoDateString,
} from "./trip-constants"

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i
const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/

/**
 * Converte strings monetárias em formato brasileiro ou internacional
 * (ex.: "1500", "1500,50", "1.500,50", "1500.50") para centavos inteiros.
 * Retorna `null` se vazio ou `NaN` se formato inválido.
 */
export function parseMoneyInputToCents(raw?: string | null): number | null {
  if (!raw) return null
  const cleaned = raw.replace(/\s+/g, "").replace(/^R\$/i, "").trim()
  if (!cleaned) return null

  const hasComma = cleaned.includes(",")
  const hasDot = cleaned.includes(".")

  let normalized = cleaned
  if (hasComma && hasDot) {
    normalized = cleaned.replace(/\./g, "").replace(",", ".")
  } else if (hasComma) {
    normalized = cleaned.replace(",", ".")
  }

  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    return Number.NaN
  }

  const parsed = Number(normalized)
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1_000_000) {
    return Number.NaN
  }

  return Math.round(parsed * 100)
}

/**
 * Formata centavos para exibição editável em inputs de formulário (ex.: "1500,50").
 */
export function formatCentsToMoneyInput(cents?: number | null): string {
  if (cents === null || cents === undefined) return ""
  return (cents / 100).toFixed(2).replace(".", ",")
}

export const objectIdSchema = z
  .string()
  .trim()
  .regex(OBJECT_ID_REGEX, { error: "Identificador inválido." })

const isoDateSchema = z
  .string()
  .trim()
  .refine(isValidIsoDateString, {
    error: "Informe uma data válida no formato AAAA-MM-DD.",
  })

const optionalHttpsUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (!value) return true
      try {
        const parsed = new URL(value)
        return parsed.protocol === "https:"
      } catch {
        return false
      }
    },
    { error: "Informe uma URL HTTPS válida para a imagem de capa." }
  )

const optionalMoneyStringSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (!value) return true
      const cents = parseMoneyInputToCents(value)
      return cents !== null && !Number.isNaN(cents)
    },
    { error: "Informe um valor numérico válido (ex.: 2500,00)." }
  )

const requiredPositiveMoneyStringSchema = z
  .string()
  .trim()
  .min(1, { error: "Informe o valor." })
  .refine(
    (value) => {
      const cents = parseMoneyInputToCents(value)
      return cents !== null && !Number.isNaN(cents) && cents > 0
    },
    { error: "Informe um valor maior que zero (ex.: 150,00)." }
  )

const optionalTimeSchema = z
  .string()
  .trim()
  .refine((value) => !value || TIME_24H_REGEX.test(value), {
    error: "Informe um horário válido no formato HH:MM.",
  })

export const tripFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, { error: "Informe um título com pelo menos 3 caracteres." })
      .max(120, { error: "O título deve ter no máximo 120 caracteres." }),
    destinationName: z
      .string()
      .trim()
      .min(2, { error: "Informe o destino principal da viagem." })
      .max(120, { error: "O destino deve ter no máximo 120 caracteres." }),
    destinationCity: z
      .string()
      .trim()
      .max(100, { error: "A cidade deve ter no máximo 100 caracteres." })
      .optional()
      .default(""),
    destinationCountry: z
      .string()
      .trim()
      .max(100, { error: "O país deve ter no máximo 100 caracteres." })
      .optional()
      .default(""),
    startDate: isoDateSchema,
    endDate: isoDateSchema,
    status: z.enum(TRIP_STATUSES, { error: "Selecione um status válido." }),
    budgetAmount: optionalMoneyStringSchema.optional().default(""),
    currency: z.enum(SUPPORTED_CURRENCIES, {
      error: "Selecione uma moeda suportada.",
    }),
    description: z
      .string()
      .trim()
      .max(500, { error: "A descrição deve ter no máximo 500 caracteres." })
      .optional()
      .default(""),
    coverImageUrl: optionalHttpsUrlSchema.optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (
      isValidIsoDateString(data.startDate) &&
      isValidIsoDateString(data.endDate) &&
      data.endDate < data.startDate
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "A data de término não pode ser anterior à data de início.",
      })
    }
  })

export type TripFormValues = z.input<typeof tripFormSchema>
export type ParsedTripFormValues = z.output<typeof tripFormSchema>

export const updateTripStatusSchema = z.object({
  tripId: objectIdSchema,
  status: z.enum(TRIP_STATUSES, { error: "Selecione um status válido." }),
})

export const itineraryItemFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, { error: "Informe um título com pelo menos 2 caracteres." })
      .max(140, { error: "O título deve ter no máximo 140 caracteres." }),
    category: z.enum(ITINERARY_CATEGORIES, {
      error: "Selecione uma categoria válida.",
    }),
    dayDate: isoDateSchema,
    startTime: optionalTimeSchema.optional().default(""),
    endTime: optionalTimeSchema.optional().default(""),
    locationName: z
      .string()
      .trim()
      .max(140, { error: "O local deve ter no máximo 140 caracteres." })
      .optional()
      .default(""),
    bookingCode: z
      .string()
      .trim()
      .max(60, { error: "O código de reserva deve ter no máximo 60 caracteres." })
      .optional()
      .default(""),
    estimatedCostAmount: optionalMoneyStringSchema.optional().default(""),
    notes: z
      .string()
      .trim()
      .max(400, { error: "As observações devem ter no máximo 400 caracteres." })
      .optional()
      .default(""),
    isConfirmed: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (
      data.startTime &&
      data.endTime &&
      TIME_24H_REGEX.test(data.startTime) &&
      TIME_24H_REGEX.test(data.endTime) &&
      data.endTime < data.startTime
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "O horário de término deve ser posterior ao início.",
      })
    }
  })

export type ItineraryItemFormValues = z.input<typeof itineraryItemFormSchema>
export type ParsedItineraryItemFormValues = z.output<
  typeof itineraryItemFormSchema
>

export const checklistItemFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, { error: "Descreva a tarefa com pelo menos 2 caracteres." })
    .max(140, { error: "A tarefa deve ter no máximo 140 caracteres." }),
  group: z
    .string()
    .trim()
    .max(60, { error: "O grupo deve ter no máximo 60 caracteres." })
    .optional()
    .default(""),
})

export type ChecklistItemFormValues = z.input<typeof checklistItemFormSchema>
export type ParsedChecklistItemFormValues = z.output<
  typeof checklistItemFormSchema
>

export const expenseFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, { error: "Informe a descrição da despesa." })
    .max(140, { error: "A descrição deve ter no máximo 140 caracteres." }),
  category: z.enum(EXPENSE_CATEGORIES, {
    error: "Selecione uma categoria válida.",
  }),
  amount: requiredPositiveMoneyStringSchema,
  currency: z.enum(SUPPORTED_CURRENCIES, {
    error: "Selecione uma moeda suportada.",
  }),
  spentAt: isoDateSchema,
  notes: z
    .string()
    .trim()
    .max(300, { error: "As observações devem ter no máximo 300 caracteres." })
    .optional()
    .default(""),
})

export type ExpenseFormValues = z.input<typeof expenseFormSchema>
export type ParsedExpenseFormValues = z.output<typeof expenseFormSchema>
