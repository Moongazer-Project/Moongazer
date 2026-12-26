// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { Skull } from "lucide-react"
import { CardEmpty } from "@/components/CardEmpty"
import { STYGIAN_DIFFICULTIES } from "@/domain/challenges"
import type { Zone } from "@/domain/gameTime"
import { type ListedSeason, seasonBest } from "@/domain/stygianBook"
import { text } from "@/i18n"
import { cn } from "@/lib/cn"
import { useNow } from "@/lib/useNow"
import { PeriodRow, PeriodSplit } from "./PeriodSplit"
import { isRunning } from "./period"
import { StygianOverview } from "./StygianOverview"
import { StygianSeasonCard } from "./StygianSeasonCard"
import { bestLine, seasonDone, seasonName, spanOf } from "./stygian"

const t = text.challengePage.stygian

type Props = { seasons: readonly ListedSeason[]; zone: Zone }

/** The Stygian Onslaught's seasons, from the records of the shown snapshot. */
export function StygianView({ seasons, zone }: Props) {
  const now = useNow()
  return (
    <PeriodSplit
      name={text.challenges.stygian}
      icon={Skull}
      periods={seasons}
      row={(season, picked, onPick) => {
        const best = seasonBest(season)
        const running = isRunning(spanOf(season), now)
        const name = seasonName(season)
        const line = bestLine(season)
        return (
          <PeriodRow
            picked={picked}
            onPick={onPick}
            running={running}
            name={name}
            tip={[name, line].join(" · ")}
            className="grid-cols-[minmax(0,1fr)_auto]"
          >
            <Pips
              reached={best?.record.difficulty ?? 0}
              gold={seasonDone(season)}
              hollow={!best?.cleared}
            />
            {/* The dots in words. */}
            <span className="sr-only">{line}</span>
          </PeriodRow>
        )
      }}
      overview={pick => <StygianOverview seasons={seasons} onPick={pick} zone={zone} />}
      detail={season => <StygianSeasonCard season={season} zone={zone} />}
      empty={
        <CardEmpty icon={Skull} title={t.emptyTitle}>
          {t.emptyBody}
        </CardEmpty>
      }
    />
  )
}

type PipsProps = { reached: number; gold: boolean; hollow: boolean }

/** The difficulty as dots, one a level: filled up to the one reached, rings where a fight was lost. */
function Pips({ reached, gold, hollow }: PipsProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex flex-none gap-[3px]",
        gold ? "text-(--gold-fill)" : "text-(--accent-hover)",
      )}
    >
      {Array.from({ length: STYGIAN_DIFFICULTIES }, (_, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: a dot's place is its identity
          key={i}
          className={cn(
            "size-1.5 rounded-full",
            i >= reached
              ? "bg-[color-mix(in_oklab,var(--foreground)_14%,transparent)]"
              : hollow
                ? "shadow-[inset_0_0_0_1.5px_currentColor]"
                : "bg-current",
          )}
        />
      ))}
    </span>
  )
}
