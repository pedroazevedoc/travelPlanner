"use client"

import { useState, useTransition } from "react"
import { useSession } from "next-auth/react"
import { Save } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import {
  CURRENCY_OPTIONS,
  type SupportedCurrency,
} from "@/lib/travel-item-validation"
import { updateProfileAction } from "../actions/update-profile-action"

export interface ProfilePreferencesFormProps {
  initialName: string
  email: string
  initialCurrency: SupportedCurrency
}

export function ProfilePreferencesForm({
  initialName,
  email,
  initialCurrency,
}: ProfilePreferencesFormProps) {
  const { update: updateClientSession } = useSession()
  const [name, setName] = useState(initialName)
  const [defaultCurrency, setDefaultCurrency] =
    useState<SupportedCurrency>(initialCurrency)
  const [nameError, setNameError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const hasInvalidName = Boolean(nameError)

  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value)
    if (nameError) {
      setNameError(null)
    }
  }

  const handleCurrencyChange = (nextCurrency: SupportedCurrency | null) => {
    if (nextCurrency) {
      setDefaultCurrency(nextCurrency)
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    startTransition(async () => {
      const result = await updateProfileAction({
        name,
        defaultCurrency,
      })

      if (!result.ok) {
        if (result.fieldError) {
          setNameError(result.fieldError)
        }
        toast.add({
          type: "error",
          title: "Não foi possível salvar",
          description: result.message,
        })
        return
      }

      setNameError(null)
      await updateClientSession()
      toast.add({
        type: "success",
        title: "Perfil atualizado",
        description: result.message,
      })
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dados pessoais e preferências</CardTitle>
        <CardDescription>
          Personalize como seu nome aparece nos roteiros compartilhados e a
          moeda padrão dos seus planejamentos.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="pb-4">
          <FieldGroup>
            <Field data-invalid={hasInvalidName || undefined}>
              <FieldLabel htmlFor="profile-name">Nome de exibição</FieldLabel>
              <Input
                id="profile-name"
                name="name"
                value={name}
                onChange={handleNameChange}
                placeholder="Seu nome completo"
                aria-invalid={hasInvalidName || undefined}
                disabled={isPending}
              />
              {hasInvalidName ? (
                <FieldError>{nameError}</FieldError>
              ) : (
                <FieldDescription>
                  Este nome será exibido no cabeçalho e em viagens com outros
                  participantes.
                </FieldDescription>
              )}
            </Field>

            <Field data-disabled>
              <FieldLabel htmlFor="profile-email">
                E-mail vinculado ao Google
              </FieldLabel>
              <Input
                id="profile-email"
                type="email"
                value={email}
                disabled
                readOnly
              />
              <FieldDescription>
                O endereço de e-mail é gerenciado pela sua conta Google e não
                pode ser alterado aqui.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="profile-currency">Moeda padrão</FieldLabel>
              <Select
                items={CURRENCY_OPTIONS}
                value={defaultCurrency}
                onValueChange={handleCurrencyChange}
                disabled={isPending}
              >
                <SelectTrigger id="profile-currency" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} side="bottom">
                  <SelectGroup>
                    {CURRENCY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription>
                Utilizada como padrão ao criar novos roteiros e orçamentos de
                viagem.
              </FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>

        <CardFooter className="justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Save data-icon="inline-start" />
            )}
            <span>
              {isPending ? "Salvando alterações..." : "Salvar preferências"}
            </span>
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
