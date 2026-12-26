// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { describe, expect, it } from "vitest"
import { text } from "@/i18n"
import type { Snapshot, Summary } from "@/lib/backend"
import { stock } from "./stock"

const snapshot = (id: number, summary: Partial<Summary>): Snapshot => ({
  id,
  takenAt: id,
  importedAt: id,
  source: "Teyvat.me",
  uid: null,
  summary: {
    characters: 10,
    weapons: 20,
    artifacts: 30,
    materials: 40,
    mora: 1000,
    primogems: 100,
    artifacts4: 5,
    artifacts3: 6,
    essence: 0,
    ...summary,
  },
  hasRaw: true,
  review: false,
  session: null,
  live: false,
})

const { tiles, number } = text

describe("stock", () => {
  it("says the first snapshot is the first", () => {
    expect(stock(snapshot(1, {}), [], "primogems")).toEqual({
      value: "100",
      number: 100,
      note: tiles.first,
    })
  })

  it("compares with the snapshot before and marks gains and losses", () => {
    const older = [snapshot(1, {})]
    const now = snapshot(2, { mora: 127_000, primogems: 40 })
    expect(stock(now, older, "mora")).toEqual({
      value: number.unit("12.7", number.units.tenThousand),
      number: 127_000,
      change: { text: `+${number.unit("12.6", number.units.tenThousand)}`, way: "gain" },
      note: tiles.sincePrevious,
    })
    expect(stock(now, older, "primogems").change).toEqual({ text: "-60", way: "loss" })
  })

  it("compares past a snapshot that did not know the currency", () => {
    const older = [snapshot(2, { mora: null, primogems: null }), snapshot(1, { primogems: 100 })]
    expect(stock(snapshot(3, { primogems: 260 }), older, "primogems").change).toEqual({
      text: "+160",
      way: "gain",
    })
  })

  it("shows a dash and nothing else for a currency no snapshot knew", () => {
    expect(stock(snapshot(2, { mora: null }), [snapshot(1, { mora: null })], "mora")).toEqual({
      value: number.missing,
    })
  })

  it("shows the last known value of a currency the file lacks, saying where it is from", () => {
    const takenAt = new Date(2026, 10, 15, 21, 4).getTime()
    const older = [{ ...snapshot(1, { mora: 127_000 }), takenAt }]
    expect(stock(snapshot(2, { mora: null }), older, "mora")).toEqual({
      value: number.unit("12.7", number.units.tenThousand),
      number: 127_000,
      borrowed: true,
      note: tiles.borrowed("11-15 21:04"),
    })
  })

  it("has no change when no older snapshot knew the currency", () => {
    const older = [snapshot(1, { mora: null })]
    expect(stock(snapshot(2, {}), older, "mora")).toEqual({ value: "1,000", number: 1000 })
  })
})
