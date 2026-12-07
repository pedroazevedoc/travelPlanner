"use client"

import { useState } from "react"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useGoogleAuth } from "@/hooks/use-google-auth"
import { ProfileAuthenticatedView } from "./profile-authenticated-view"
import { ProfileGuestView } from "./profile-guest-view"
import { ProfileTriggerButton } from "./profile-trigger-button"

export interface ProfileSheetProps {
  favoritesCount?: number
}

export function ProfileSheet({ favoritesCount = 0 }: ProfileSheetProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleCloseSheet = () => {
    setIsOpen(false)
  }

  const {
    user,
    isLoadingSession,
    isAuthenticated,
    isSigningOut,
    handleSignOut,
  } = useGoogleAuth({
    onSignOutSuccess: handleCloseSheet,
  })

  const handleSignOutClick = () => {
    void handleSignOut("/")
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <ProfileTriggerButton
        user={user}
        isLoadingSession={isLoadingSession}
        isAuthenticated={isAuthenticated}
      />

      <SheetContent side="right" className="flex flex-col gap-0 p-0">
        <SheetHeader>
          <SheetTitle>
            {isAuthenticated ? "Minha conta" : "Sua conta"}
          </SheetTitle>
          <SheetDescription>
            {isAuthenticated
              ? "Gerencie seu perfil, destinos favoritos e sessão."
              : "Acesse sua conta Google para sincronizar suas viagens."}
          </SheetDescription>
        </SheetHeader>

        {isAuthenticated && user ? (
          <ProfileAuthenticatedView
            user={user}
            favoritesCount={favoritesCount}
            isSigningOut={isSigningOut}
            onNavigate={handleCloseSheet}
            onSignOut={handleSignOutClick}
          />
        ) : (
          <ProfileGuestView onCloseSheet={handleCloseSheet} />
        )}
      </SheetContent>
    </Sheet>
  )
}
