// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

/** What the Stygian Onslaught's column, overview and details say of a season alike. */

import { fightTime, stygianDone } from "@/domain/challenges"
import { type ListedSeason, seasonBest } from "@/domain/stygianBook"
import { text } from "@/i18n"

/** A season's dates as the shared helpers take them. */
export function spanOf({ season, current }: ListedSeason) {
  return { start: season?.begin, end: season?.end, current }
}

/** What a season is called: its name, where the table has it. */
export function seasonName({ season }: ListedSeason) {
  return season?.name ?? text.challengePage.unknownSeason
}

/** Whether the season is done as the overview's card counts it: its bars are then gold. */
export function seasonDone({ records }: ListedSeason) {
  return records.some(stygianDone)
}

/** "Difficulty 5 · All 3 cleared · 2m 31s": a season's better record in a line. */
export function bestLine(season: ListedSeason) {
  const best = seasonBest(season)
  if (!best) return ""
  return [
    text.challenges.stygianDifficulty(best.record.difficulty),
    text.challenges.stygianNote(best.done, best.total),
    best.totalTime !== undefined && fightTime(best.totalTime),
  ]
    .filter(Boolean)
    .join(" · ")
}
