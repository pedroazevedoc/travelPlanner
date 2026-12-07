const DEFAULT_CALLBACK_PATH = "/dashboard"

/**
 * Garante que a URL de retorno pós-login seja sempre um caminho interno válido,
 * prevenindo vulnerabilidades de Open Redirect.
 */
export function sanitizeCallbackUrl(
  rawUrl?: string | string[] | null,
  fallback: string = DEFAULT_CALLBACK_PATH
): string {
  const candidate = Array.isArray(rawUrl) ? rawUrl[0] : rawUrl

  if (!candidate) {
    return fallback
  }

  const trimmed = candidate.trim()
  const isInternalRelativePath =
    trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.includes("\\")

  return isInternalRelativePath ? trimmed : fallback
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: "Não foi possível iniciar a autenticação com o Google.",
  OAuthCallback: "Ocorreu um problema ao validar o retorno do Google.",
  OAuthCreateAccount: "Não foi possível criar sua conta com o Google.",
  OAuthAccountNotLinked:
    "Este e-mail já está vinculado a outro método de acesso.",
  AccessDenied: "O acesso foi cancelado ou negado.",
  Configuration: "Há um erro na configuração do provedor de autenticação.",
  Default: "Não foi possível concluir o login. Tente novamente.",
}

/**
 * Converte códigos de erro do NextAuth em mensagens amigáveis em pt-BR.
 */
export function getAuthErrorMessage(
  rawError?: string | string[] | null
): string | null {
  const errorCode = Array.isArray(rawError) ? rawError[0] : rawError

  if (!errorCode) {
    return null
  }

  return AUTH_ERROR_MESSAGES[errorCode] ?? AUTH_ERROR_MESSAGES.Default
}

/**
 * Extrai até duas iniciais em maiúsculas a partir do nome ou e-mail do usuário.
 */
export function getUserInitials(
  name?: string | null,
  email?: string | null
): string {
  const cleanName = name?.trim()

  if (cleanName) {
    const parts = cleanName.split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    }
    return parts[0].slice(0, 2).toUpperCase()
  }

  const cleanEmail = email?.trim()
  if (cleanEmail) {
    return cleanEmail.slice(0, 2).toUpperCase()
  }

  return "PV"
}
