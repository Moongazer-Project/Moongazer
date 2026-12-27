// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

/**
 * The Imaginarium Theater's seasons as the account's snapshots saw them. The game tells the
 * running season only, so a past one is known as far as a snapshot taken in it tells: one whose
 * export is still kept, or what was kept of one whose export is gone.
 */

import { type Theater, theaterOf } from "@/domain/account"
import { allStars } from "@/domain/challenges"
import type { Zone } from "@/domain/gameTime"
import { theaterEnd } from "@/domain/overviewData"

/** What one snapshot says of the season running when it was taken. */
export type TheaterSight = { takenAt: number; theater: Theater }

export type ListedTheater = {
  /** The season. */
  id: number
  /** Missing for a season the table lacks. */
  start?: number
  end?: number
  record: Theater
  /** When the snapshot the record is from was taken. */
  seenAt: number
  /** The season the shown snapshot was taken in, whose record may not be the last word. */
  current: boolean
}

/** Whether a run of the season shows in the record: the overview's card asks the same. */
export function theaterPlayed({ acts }: Theater) {
  return acts > 0
}

/**
 * What the account's exports say (`rows`, each an export's unparsed theater state) and, after
 * them, what the shown snapshot does: no kept export may have that yet.
 */
export function theaterSights(
  rows: readonly { takenAt: number; theater: unknown }[],
  shown?: { takenAt: number; theater: Theater | undefined },
): TheaterSight[] {
  const sights = rows.flatMap(({ takenAt, theater: raw }) => {
    const theater = theaterOf(raw)
    return theater ? [{ takenAt, theater }] : []
  })
  if (shown?.theater) sights.push({ takenAt: shown.takenAt, theater: shown.theater })
  return sights
}

/**
 * Each season in the last snapshot that has it, up to the one taken at `takenAt`; the newest
 * season first. A run started over shows nothing until it ends, so a snapshot without a run does
 * not take the place of one with.
 */
export function listedTheater(
  sights: readonly TheaterSight[],
  takenAt: number,
  zone: Zone,
): ListedTheater[] {
  const last = new Map<number, TheaterSight>()
  let newest: TheaterSight | undefined
  for (const sight of sights.toSorted((a, b) => a.takenAt - b.takenAt)) {
    if (sight.takenAt > takenAt) break
    newest = sight
    const held = last.get(sight.theater.season)
    if (!held || theaterPlayed(sight.theater) || !theaterPlayed(held.theater)) {
      last.set(sight.theater.season, sight)
    }
  }
  return [...last.values()]
    .map(({ takenAt: seenAt, theater }) => {
      const end = theaterEnd(theater.season, zone)
      return {
        id: theater.season,
        // Seasons follow one another, so one began when the one before it ended.
        start: theaterEnd(theater.season - 1, zone),
        end,
        record: theater,
        seenAt,
        // A shown snapshot without the theater's state may be of a later season than the newest.
        current:
          theater.season === newest?.theater.season && !(end !== undefined && takenAt >= end),
      }
    })
    .toSorted((a, b) => b.id - a.id)
}

/**
 * The seasons as a whole: how many have a run whose Stellas are told (`counted`), how many of
 * those won every one, the Stellas of them all, and the hardest difficulty played.
 */
export function theaterOverall(listed: readonly ListedTheater[]) {
  const runs = listed.filter(({ record }) => theaterPlayed(record))
  const stars = runs.flatMap(({ record }) => record.stars ?? [])
  return {
    recorded: listed.length,
    counted: stars.length,
    full: runs.filter(({ record }) => allStars(record.stars, record.maxStars)).length,
    stars: stars.reduce((sum, n) => sum + n, 0),
    level: Math.max(0, ...runs.map(({ record }) => record.level ?? 0)),
  }
}
