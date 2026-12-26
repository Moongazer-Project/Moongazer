// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { CardHeader } from "@/components/CardHeader"
import { Panel } from "@/components/Panel"
import { fightTime, STYGIAN_DIFFICULTIES } from "@/domain/challenges"
import type { Zone } from "@/domain/gameTime"
import {
  fieldedTotals,
  fightRecords,
  type ListedSeason,
  seasonBest,
  stygianOverall,
} from "@/domain/stygianBook"
import { text } from "@/i18n"
import { cn } from "@/lib/cn"
import { Chart, ChartBar, monthOf, Section, Tile } from "./period"
import { Ranking } from "./Ranking"
import { Records } from "./Records"
import { bestLine, seasonDone, seasonName, spanOf } from "./stygian"

const t = text.challengePage.stygian

type Props = {
  /** The newest first. */
  seasons: readonly ListedSeason[]
  onPick: (id: number) => void
  zone: Zone
}

/** A total time as "2:31", short enough to stand under a bar. */
function clock(seconds: number) {
  const s = Math.round(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

/**
 * The seasons as a whole: how hard each was beaten and how fast, who fought most, and the highest
 * of each fight figure.
 */
export function StygianOverview({ seasons, onPick, zone }: Props) {
  const overall = stygianOverall(seasons)
  const totals = fieldedTotals(seasons)
  const held = fightRecords(seasons)
  const first = seasons.at(-1)
  const last = seasons[0]
  return (
    <Panel aria-label={text.challengePage.overview} className="@container/detail min-w-0 gap-4">
      <CardHeader title={text.challengePage.overview}>
        {first && last && (
          <span className="tabular text-[12px] text-muted">
            {text.challenges.period(monthOf(spanOf(first), zone), monthOf(spanOf(last), zone))}
          </span>
        )}
      </CardHeader>
      <dl className="-mt-2 grid grid-cols-2 gap-2 @[640px]/detail:grid-cols-4">
        <Tile label={t.tiles.recorded}>{text.challengePage.periodCount(overall.recorded)}</Tile>
        <Tile label={t.tiles.cleared} gold bar={overall.cleared / Math.max(1, overall.recorded)}>
          {text.challengePage.periodCount(overall.cleared)}
        </Tile>
        <Tile label={t.tiles.hardest}>
          {overall.hardest > 0
            ? text.challenges.stygianDifficulty(overall.hardest)
            : text.number.missing}
        </Tile>
        <Tile label={t.tiles.fastest} hint={overall.fastest && t.fastestHint(overall.hardest)}>
          {overall.fastest ? fightTime(overall.fastest.time) : text.number.missing}
        </Tile>
      </dl>
      <Section title={t.chart} hint={t.chartHint}>
        <Chart>
          {seasons.toReversed().map(season => {
            const best = seasonBest(season)
            return (
              // Gold where the season is done, hatched where a fight was lost.
              <ChartBar
                key={season.id}
                share={(best?.record.difficulty ?? 0) / STYGIAN_DIFFICULTIES}
                value={best?.record.difficulty}
                gold={seasonDone(season)}
                hatched={!best?.cleared}
                label={
                  best?.totalTime === undefined
                    ? text.number.missing
                    : best.cleared
                      ? clock(best.totalTime)
                      : `${best.done}/${best.total}`
                }
                name={[seasonName(season), bestLine(season)].join(" · ")}
                onPick={() => onPick(season.id)}
              />
            )
          })}
        </Chart>
      </Section>
      <div
        className={cn(
          "grid gap-4",
          // Side by side where there is room, unless no fight has a figure to hold a record of.
          held.length > 0 &&
            "@[640px]/detail:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] @[640px]/detail:gap-6",
        )}
      >
        <Ranking
          title={t.ranking}
          hint={t.rankingHint}
          totals={totals}
          amount={t.fights}
          share={t.inSeasons}
        />
        {held.length > 0 && (
          <Records
            records={held.map(({ name, value, by, id }) => {
              const of = seasons.find(season => season.id === id)
              return { label: t.figures[name], value, by, id, when: of ? seasonName(of) : "" }
            })}
            onPick={onPick}
          />
        )}
      </div>
    </Panel>
  )
}
