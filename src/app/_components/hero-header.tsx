"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Compass, Menu } from "lucide-react";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { ActionLink, NavItem } from "./destinations-data";

export interface HeroHeaderProps {
  brand: string;
  navigation: NavItem[];
  primaryAction: ActionLink;
}

export function HeroHeader({
  brand,
  navigation,
  primaryAction,
}: HeroHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleCloseMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className="relative z-20 border-b border-border/80 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1232px] items-center px-5 sm:h-[76px] sm:px-6 lg:px-8">
        <Link
          href="#sobre"
          aria-label={`${brand} — início`}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:text-xl"
        >
          <Compass className="size-6 shrink-0 text-primary" aria-hidden="true" />
          <span>{brand}</span>
        </Link>

        <nav
          aria-label="Navegação principal"
          className="ml-10 hidden items-center gap-7 text-sm font-medium text-muted-foreground sm:flex lg:ml-16 lg:gap-8"
        >
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3 sm:gap-4">
          <ModeToggle />

          <Button
            render={<Link href={primaryAction.href} />}
            nativeButton={false}
            className="hidden h-10 rounded-full bg-foreground px-4 text-xs font-medium text-background transition-transform hover:-translate-y-0.5 hover:bg-foreground/90 sm:inline-flex"
          >
            <span>Começar a planejar</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Button>

          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="sm:hidden"
                  aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
                  aria-expanded={isMenuOpen}
                />
              }
            >
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>

            <SheetContent side="right" className="w-[280px] sm:hidden">
              <SheetHeader className="border-b border-border pb-4">
                <SheetTitle className="flex items-center gap-2 text-left text-base font-bold">
                  <Compass
                    className="size-5 text-primary"
                    aria-hidden="true"
                  />
                  <span>{brand}</span>
                </SheetTitle>
              </SheetHeader>

              <nav
                aria-label="Navegação móvel"
                className="flex flex-col gap-1 px-4 py-2"
              >
                {navigation.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={handleCloseMenu}
                    className="flex items-center justify-between rounded-lg px-2 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                ))}
              </nav>

              <div className="mt-auto border-t border-border p-4">
                <Button
                  render={
                    <Link href={primaryAction.href} onClick={handleCloseMenu} />
                  }
                  nativeButton={false}
                  className="h-10 w-full rounded-full bg-foreground text-xs font-medium text-background hover:bg-foreground/90"
                >
                  <span>Começar a planejar</span>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
