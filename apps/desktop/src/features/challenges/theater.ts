// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

/** What the Imaginarium Theater's column, overview and details say of a season alike. */

import { theaterLevelName } from "@/domain/overviewData"
import { type ListedTheater, theaterPlayed } from "@/domain/theaterBook"
import { text } from "@/i18n"

/** A season's difficulty by name, where the snapshot and the table tell it. */
export function levelOf({ record }: ListedTheater) {
  return record.level === undefined ? undefined : theaterLevelName(record.level)
}

/** How much of a bar a season's Stellas fill, where the snapshot tells them. */
export function stellaShare({ record: { stars, maxStars } }: ListedTheater) {
  return stars === undefined || !maxStars ? undefined : stars / maxStars
}

/** "Visionary · Act 8 · 7 / 8 stars": a season's record in a line, with the Stellas it tells. */
export function seasonLine(season: ListedTheater) {
  if (!theaterPlayed(season.record)) return text.challengePage.theater.notPlayed
  const { acts, stars, maxStars } = season.record
  return [
    levelOf(season),
    text.challenges.theaterAct(acts),
    stars !== undefined && maxStars !== undefined && text.challenges.stars(stars, maxStars),
  ]
    .filter(Boolean)
    .join(" · ")
}
