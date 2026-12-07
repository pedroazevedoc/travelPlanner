"use server"

import { revalidatePath } from "next/cache"

import { getAuthenticatedUser } from "@/lib/get-authenticated-user"
import {
  isSupportedCurrency,
  type SupportedCurrency,
} from "@/lib/travel-item-validation"
import { db } from "@/prisma/db"

export interface UpdateProfileInput {
  name: string
  defaultCurrency: string
}

export interface UpdateProfileResult {
  ok: boolean
  message: string
  fieldError?: string
}

export async function updateProfileAction(
  input: UpdateProfileInput
): Promise<UpdateProfileResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      message: "Sua sessão expirou. Faça login novamente.",
    }
  }

  const trimmedName = input.name.trim()
  if (trimmedName.length < 2 || trimmedName.length > 80) {
    return {
      ok: false,
      message: "Verifique os campos informados.",
      fieldError: "Informe um nome entre 2 e 80 caracteres.",
    }
  }

  const currencyCandidate = input.defaultCurrency.trim().toUpperCase()
  if (!isSupportedCurrency(currencyCandidate)) {
    return {
      ok: false,
      message: "Selecione uma moeda padrão válida.",
    }
  }

  const safeCurrency: SupportedCurrency = currencyCandidate

  try {
    await db.orm.users.where({ id: user.id }).update({
      name: trimmedName,
      defaultCurrency: safeCurrency,
    })

    revalidatePath("/perfil")
    revalidatePath("/", "layout")

    return {
      ok: true,
      message: "Suas preferências de perfil foram atualizadas.",
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível salvar suas alterações no momento.",
    }
  }
}
