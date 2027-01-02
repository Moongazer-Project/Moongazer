// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { ChevronDown, Landmark } from "lucide-react"
import { useState } from "react"
import { Bar } from "@/components/Bar"
import { Panel } from "@/components/Panel"
import { headlineRewards, type RewardItem } from "@/domain/offerings"
import type { StatueCard, StatueView } from "@/domain/statues"
import { text } from "@/i18n"
import { cn } from "@/lib/cn"
import { formatNumber } from "@/lib/format"

const t = text.statuePanel

const isRewardKey = (key: string): key is keyof typeof t.items => key in t.items

function rewardLabel(item: RewardItem) {
  const label = isRewardKey(item.key) ? t.items[item.key] : item.key
  return item.count === 1 ? label : `${label} ${t.count(item.count)}`
}

/** Statues of The Seven by nation, with current level, progress and remaining rewards. */
export function StatuePanel({ view }: { view: StatueView }) {
  const [expanded, setExpanded] = useState<number | null>(null)
  const summary =
    view.primogems > 0
      ? t.summaryWithPrimogems(view.count, view.maxed, view.remainingLevels, view.primogems)
      : t.summary(view.count, view.maxed, view.remainingLevels)
  const stamina = view.stamina
  const known = stamina !== undefined
  const summaryWithStamina =
    stamina !== undefined && stamina > 0 ? `${summary} · ${t.staminaLeft(stamina)}` : summary
  return (
    <Panel className="gap-4">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="flex size-9 items-center justify-center rounded-[8px] bg-(--accent-soft) text-(--accent-text)"
          >
            <Landmark size={18} />
          </span>
          <div className="flex flex-col gap-0.5">
            <h2 className="font-semibold text-[16px]">{t.title}</h2>
            <span className="text-[12px] text-muted">{t.hint}</span>
          </div>
        </div>
        {known && <span className="text-[13px] text-muted tabular">{summaryWithStamina}</span>}
      </header>
      {view.cards.length === 0 ? (
        <p className="text-[13px] text-muted">{known ? t.empty : text.snapshot.notRead}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {view.cards.map(card => (
            <StatueCardView
              key={card.id}
              card={card}
              open={expanded === card.id}
              onToggle={() => setExpanded(current => (current === card.id ? null : card.id))}
            />
          ))}
        </div>
      )}
    </Panel>
  )
}

function StatueCardView({
  card,
  open,
  onToggle,
}: {
  card: StatueCard
  open: boolean
  onToggle: () => void
}) {
  const { shown, extra } = headlineRewards(card.remaining, 4)
  const details = !card.maxed && card.levels.length > 0
  return (
    <div className="flex flex-col gap-2 rounded-[12px] border border-border bg-surface px-3.5 py-3">
      <button
        type="button"
        onClick={onToggle}
        disabled={!details}
        aria-expanded={details ? open : undefined}
        className={cn(
          "flex w-full items-start justify-between gap-2 rounded-[6px] text-left focus-visible:outline-2 focus-visible:outline-(--focus) focus-visible:outline-offset-2",
          details ? "cursor-pointer" : "cursor-default",
        )}
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-semibold text-[14px]">{card.name}</span>
          <span className="flex items-center gap-1.5 text-[12px] text-muted tabular">
            <span>{t.level(card.level, card.maxLevel)}</span>
            {!card.maxed && <span>· {t.remainingLevels(card.remainingLevels)}</span>}
          </span>
        </span>
        {details && (
          <span className="flex shrink-0 items-center gap-1 pt-0.5 text-[11px] text-muted">
            <span className="hidden sm:inline">{open ? t.collapse : t.expand}</span>
            <ChevronDown
              size={15}
              aria-hidden
              className={cn("transition-transform", open && "rotate-180")}
            />
          </span>
        )}
      </button>
      <Bar
        value={card.maxLevel > 0 ? Math.min(card.level / card.maxLevel, 1) : 1}
        tone={card.maxed ? "ok" : "accent"}
        className="h-1.5"
      />
      {card.maxed ? (
        <span className="text-[12px] text-muted">{t.maxed}</span>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {shown.map(item => (
            <span
              key={item.key}
              className="rounded-full bg-(--accent-soft) px-2 py-0.5 text-[11px] text-(--accent-text) tabular"
            >
              {rewardLabel(item)}
            </span>
          ))}
          {extra > 0 && (
            <span className="rounded-full bg-(--field-border) px-2 py-0.5 text-[11px] text-muted tabular">
              {t.more(extra)}
            </span>
          )}
        </div>
      )}
      {open && details && (
        <div className="flex max-h-64 flex-col gap-1.5 overflow-y-auto border-t border-border pt-2">
          <span className="font-semibold text-[11px] text-muted">{t.nextLevels}</span>
          {card.levels.map(entry => (
            <div key={entry.level} className="flex items-start gap-2 text-[12px]">
              <span className="mt-px inline-flex min-w-[44px] shrink-0 justify-center rounded-[5px] bg-(--accent-soft) px-1.5 py-0.5 text-[11px] text-(--accent-text) tabular">
                Lv.{formatNumber(entry.level)}
              </span>
              <span className="min-w-0 flex-1 text-muted">
                {entry.items.map(rewardLabel).join(" · ")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
