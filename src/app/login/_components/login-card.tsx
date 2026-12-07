import Link from "next/link"
import { AlertCircle, ArrowLeft, Compass, ShieldCheck } from "lucide-react"

import { GoogleSignInButton } from "@/components/auth/google-sign-in-button"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export interface LoginCardProps {
  callbackUrl: string
  errorMessage: string | null
}

export function LoginCard({ callbackUrl, errorMessage }: LoginCardProps) {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="items-center text-center">
        <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Compass className="size-6" aria-hidden="true" />
        </div>
        <CardTitle className="text-xl">Acesse sua conta</CardTitle>
        <CardDescription>
          Entre com sua conta Google para salvar destinos favoritos, sincronizar
          seu carrinho e organizar seus roteiros.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <GoogleSignInButton callbackUrl={callbackUrl} />

        <Separator />

        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>Autenticação segura gerenciada pelo Google OAuth 2.0</span>
        </div>
      </CardContent>

      <CardFooter className="justify-center">
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/" />}
        >
          <ArrowLeft data-icon="inline-start" />
          <span>Voltar para a página inicial</span>
        </Button>
      </CardFooter>
    </Card>
  )
}
