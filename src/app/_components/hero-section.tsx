"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { MotionConfig, motion } from "motion/react";

import { Button } from "@/components/ui/button";
import type { ActionLink } from "./destinations-data";

export interface HeroSectionProps {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  primaryAction: ActionLink;
  secondaryAction: ActionLink;
  caption?: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export function HeroSection({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  caption = "ROTEIROS INTELIGENTES. VIAGENS INESQUECÍVEIS.",
}: HeroSectionProps) {
  return (
    <MotionConfig reducedMotion="user">
      <section
        id="sobre"
        aria-labelledby="hero-title"
        className="relative z-10 px-5 pt-11 text-center sm:px-6 sm:pt-14 min-[1700px]:pt-[70px]"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mx-auto flex max-w-[1150px] flex-col items-center"
        >
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.02em] text-muted-foreground sm:gap-2.5 sm:text-xs"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-primary shadow-[0_0_12px_var(--primary)]"
            />
            <span>{eyebrow}</span>
          </motion.div>

          <motion.h1
            id="hero-title"
            variants={itemVariants}
            className="my-5 max-w-[1150px] text-[clamp(28px,8.2vw,52px)] font-semibold leading-[1.1] tracking-[-0.055em] text-balance text-foreground sm:my-6 sm:text-[clamp(44px,5.3vw,80px)] sm:leading-[1.08] min-[1700px]:text-[86px]"
          >
            {title}
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mx-auto max-w-[360px] text-[13px] leading-[1.75] tracking-[-0.015em] text-pretty text-muted-foreground sm:max-w-[620px] sm:text-base sm:leading-[1.8]"
          >
            {description}
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="mt-7 flex flex-wrap items-center justify-center gap-5 sm:gap-8"
          >
            <Button
              render={<Link href={primaryAction.href} />}
              nativeButton={false}
              className="h-12 gap-3 rounded-full bg-foreground px-5 text-xs font-medium text-background transition-transform hover:-translate-y-0.5 hover:bg-foreground/90 sm:h-[52px] sm:gap-4 sm:px-6 sm:text-[13px]"
            >
              <span>{primaryAction.label}</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Button>

            <Link
              href={secondaryAction.href}
              className="inline-flex items-center gap-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:gap-3 sm:text-[13px]"
            >
              <span>{secondaryAction.label}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-8 flex items-center justify-center gap-2.5 text-[8px] font-medium tracking-[1.4px] text-muted-foreground/70 sm:mt-9 sm:gap-3.5 sm:text-[9px] sm:tracking-[1.8px]"
          >
            <span
              aria-hidden="true"
              className="h-px w-4 bg-muted-foreground/30 sm:w-6"
            />
            <span>{caption}</span>
            <span
              aria-hidden="true"
              className="h-px w-4 bg-muted-foreground/30 sm:w-6"
            />
          </motion.div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
