// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { text } from "@/i18n"
import type { Snapshot } from "@/lib/backend"
import {
  formatAmountFine,
  formatMonthDay,
  formatNumber,
  formatTime,
  type Signed,
  signedDelta,
} from "@/lib/format"

export type Stock = {
  /** A dash when neither this snapshot nor an older one has the count. */
  value: string
  /** The number `value` writes. */
  number?: number
  /** Since the last older snapshot that has a count. */
  change?: Signed
  /** An older snapshot's value, shown because this one has none. */
  borrowed?: boolean
  /** What the value or the change is of. */
  note?: string
}

const { tiles } = text

/**
 * A snapshot's Mora or Primogems with the change since the snapshot before (`older` is every
 * older one, newest first). A snapshot without materials knows neither, so it compares with the
 * last snapshot that did, and shows that one's value when it has none.
 */
export function stock(snapshot: Snapshot, older: Snapshot[], key: "mora" | "primogems"): Stock {
  // Mora runs to millions, written down to the ten thousand; Primogems stay exact.
  const format = key === "mora" ? formatAmountFine : formatNumber
  const known = older.find(s => s.summary[key] !== null)
  const last = known?.summary[key] ?? null
  const value = snapshot.summary[key]
  if (value === null) {
    if (!known || last === null) return { value: text.number.missing }
    const when = `${formatMonthDay(known.takenAt)} ${formatTime(known.takenAt)}`
    return { value: format(last), number: last, borrowed: true, note: tiles.borrowed(when) }
  }
  const shown = { value: format(value), number: value }
  if (older.length === 0) return { ...shown, note: tiles.first }
  if (last === null) return shown
  return { ...shown, change: signedDelta(value - last), note: tiles.sincePrevious }
}
