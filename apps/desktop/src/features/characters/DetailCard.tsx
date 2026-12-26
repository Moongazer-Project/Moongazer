// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import type { ReactNode } from "react"
import { Panel } from "@/components/Panel"
import { cn } from "@/lib/cn"

type Props = {
  title: string
  /** Beside the title. */
  lead?: ReactNode
  /** At the header's right end: a note, or the card's button. */
  aside?: ReactNode
  className?: string
  children: ReactNode
}

/** A card of the character details, denser than a page's cards: a whole tab fits in the window. */
export function DetailCard({ title, lead, aside, className, children }: Props) {
  return (
    <Panel aria-label={title} className={cn("gap-0 rounded-[14px] px-3.5 py-2.5", className)}>
      <div className="mb-1.5 flex min-h-6 flex-wrap items-center gap-x-2 text-[12px] text-muted">
        <h2 className="flex-none font-semibold text-[13px] text-foreground">{title}</h2>
        {lead}
        {aside && <div className="ml-auto flex flex-none items-center gap-2">{aside}</div>}
      </div>
      {children}
    </Panel>
  )
}
