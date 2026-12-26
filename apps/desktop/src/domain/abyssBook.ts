// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

/** The Spiral Abyss record book: the periods of the game's Challenge Summary. */

import type { AbyssPeriod, Account } from "@/domain/account"
import type { Zone } from "@/domain/gameTime"
import {
  type AbyssBlessing,
  abyssBlessing,
  abyssPeriodAt,
  abyssSeasonOf,
  abyssStart,
} from "@/domain/overviewData"

/** Every star of a Spiral Abyss period: four floors of three chambers, three stars each. */
export const ABYSS_STARS = 36

/** What of an account says which periods it has. */
type Source = Pick<Account, "tasks" | "endgame">

/**
 * The record book's entry for the period the snapshot was taken in. The book usually holds older
 * periods only, so this is often none. An export without the period was still taken in one, which
 * the book may hold.
 */
export function heldPeriod({ tasks, endgame }: Source, takenAt: number, zone: Zone) {
  const start = tasks?.abyss?.start ?? abyssPeriodAt(takenAt, zone)?.start
  const season = start === undefined ? undefined : abyssSeasonOf(start, zone)
  return season === undefined ? undefined : endgame?.abyss?.find(p => p.season === season)
}

/**
 * The record book's periods other than the running one (`running`, as heldPeriod finds it): the
 * newest `count` of them, the oldest first.
 */
export function pastAbyss(
  periods: AbyssPeriod[] | undefined,
  running: AbyssPeriod | undefined,
  count = 8,
) {
  return (periods ?? [])
    .filter(period => period !== running)
    .toSorted((a, b) => a.season - b.season)
    .slice(-count)
}

export type ListedPeriod = {
  /** The season; when the period opened, for one only the tasks have whose season is not told. */
  id: number
  /** Missing for a season the table lacks. */
  start?: number
  end?: number
  blessing?: AbyssBlessing
  stars: number
  /** The book's entry; none for the snapshot's own period while the book lacks it. */
  record?: AbyssPeriod
  /** The period the snapshot was taken in, whose stars may not be the last word. */
  current: boolean
}

/**
 * The periods to list, the newest first: those in the record book and the one the snapshot was
 * taken in. Empty without a record book.
 */
export function listedPeriods(account: Source, takenAt: number, zone: Zone): ListedPeriod[] {
  const book = account.endgame?.abyss ?? []
  if (book.length === 0) return []
  const running = account.tasks?.abyss
  const held = heldPeriod(account, takenAt, zone)
  const rows = book.map((record): ListedPeriod => {
    const current = record === held
    // The table may lack the running period, whose dates the export has.
    const start = abyssStart(record.season, zone) ?? (current ? running?.start : undefined)
    const end = start === undefined ? undefined : abyssPeriodAt(start, zone)?.end
    return {
      id: record.season,
      start,
      end: end ?? (current ? running?.end : undefined),
      blessing: start === undefined ? undefined : abyssBlessing(start, zone),
      // Stars never drop within a period, and either the tasks or the book may be the older.
      stars: current && running ? Math.max(running.stars, record.stars) : record.stars,
      record,
      current,
    }
  })
  if (running && !held) {
    const { start, end, stars } = running
    const blessing = abyssBlessing(start, zone)
    // By its season, so that it is the same row once the book has the period.
    const id = abyssSeasonOf(start, zone) ?? start
    rows.push({ id, start, end, blessing, stars, current: true })
  }
  return rows.toSorted((a, b) => Number(b.current) - Number(a.current) || b.id - a.id)
}
