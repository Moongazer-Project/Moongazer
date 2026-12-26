// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { text } from "@/i18n"
import type { Snapshot } from "@/lib/backend"
import { formatNumber, type Signed, signedDelta } from "@/lib/format"
import type { PageKey } from "@/lib/route"

/** The changes since the snapshot before, then a note on them; or a note alone. */
type Change = { deltas: Signed[]; note: string }

export type Tile = {
  label: string
  value: string
  /** The numbers `value` writes: one, or two written as tiles.pair. */
  numbers?: number[]
  /** Set when the value is a note rather than a count: why there is no count. */
  hint?: string
  /**
   * Null when no change line is shown: the count is unknown, or no older
   * snapshot has one to compare with.
   */
  change: Change | null
  /** The page the tile opens, once that page exists. */
  page?: PageKey
}

const { tiles } = text
const noted = (note: string): Change => ({ deltas: [], note })
const FIRST = noted(tiles.first)

function since(deltas: [number] | [number, number]): Change {
  return { deltas: deltas.map(signedDelta), note: tiles.sincePrevious }
}

/**
 * The four counts of a snapshot, each with its change since the snapshot
 * before (`older` is every older one, newest first).
 */
export function countTiles(snapshot: Snapshot, older: Snapshot[]): Tile[] {
  const now = snapshot.summary
  const before = older[0]?.summary

  function count(label: string, key: "characters" | "weapons" | "artifacts"): Tile {
    const value = now[key]
    return {
      label,
      value: formatNumber(value),
      numbers: [value],
      change: before ? since([value - before[key]]) : FIRST,
    }
  }

  function lowArtifacts(): Tile {
    const label = tiles.lowArtifacts
    const four = now.artifacts4
    const three = now.artifacts3
    if (four === null || three === null) return { label, value: text.number.missing, change: null }
    if (four === 0 && three === 0) {
      return { label, value: tiles.notIncluded, hint: tiles.notIncludedHint, change: null }
    }
    const value = tiles.pair(formatNumber(four), formatNumber(three))
    const numbers = [four, three]
    if (!before) return { label, value, numbers, change: FIRST }
    const { artifacts4: fourBefore, artifacts3: threeBefore } = before
    // A snapshot without any is taken as filtered by the export, not as a count to compare with.
    const known = fourBefore !== null && threeBefore !== null && fourBefore + threeBefore > 0
    const change = known ? since([four - fourBefore, three - threeBefore]) : null
    return { label, value, numbers, change }
  }

  return [
    { ...count(tiles.characters, "characters"), page: "characters" },
    { ...count(tiles.weapons, "weapons"), page: "weapons" },
    { ...count(tiles.artifacts, "artifacts"), page: "artifacts" },
    { ...lowArtifacts(), page: "artifacts" },
  ]
}
