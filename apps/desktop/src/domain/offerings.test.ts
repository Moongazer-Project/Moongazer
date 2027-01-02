// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { describe, expect, it } from "vitest"
import { combineItems, headlineRewards, offeringView, type RewardItem } from "@/domain/offerings"

const amounts = (items: readonly RewardItem[]) =>
  Object.fromEntries(items.map(entry => [entry.key, entry.count]))

describe("offeringView", () => {
  it("hides unopened offerings and groups opened ones by city in game order", () => {
    const view = offeringView(
      new Map([
        [2, 43],
        [1, 12],
        [10, 5],
      ]),
    )
    expect(view.groups.map(group => group.cityId)).toEqual([1, 3, 7])
    expect(view.count).toBe(3)
    expect(view.groups[0]?.offerings[0]?.maxed).toBe(true)
  })

  it("sums the rewards from the next level to the cap", () => {
    const view = offeringView(new Map([[2, 43]]))
    const card = view.groups[0]?.offerings[0]
    expect(card?.maxLevel).toBe(50)
    expect(card?.remainingLevels).toBe(7)
    expect(card?.levels.map(entry => entry.level)).toEqual([44, 45, 46, 47, 48, 49, 50])
    expect(amounts(card?.remaining ?? [])).toMatchObject({
      crown: 1,
      acquaintedFate: 2,
      intertwinedFate: 2,
      northBilletBow: 1,
      nameCardInazuma: 1,
      furnishingInazuma: 1,
      enhancementOre: 70,
      mora: 350000,
      adventureExp: 1200,
      dreamSolvent: 1,
    })
    expect(view.primogems).toBe(0)
  })

  it("keeps primogems for systems that still award them", () => {
    const view = offeringView(
      new Map([
        [6, 3],
        [9, 49],
      ]),
    )
    expect(view.primogems).toBe(350)
    const natlan = view.groups.find(group => group.cityId === 6)?.offerings[0]
    expect(amounts(natlan?.remaining ?? [])).toMatchObject({
      primogem: 50,
      sanctifyingOil: 5,
      sanctifyingElixir: 1,
      furnishing: 1,
    })
    expect(natlan?.remaining.some(entry => entry.key === "adventureExp")).toBe(false)
  })

  it("marks five-level settlements as maxed at level 5", () => {
    const view = offeringView(new Map([[10, 5]]))
    const card = view.groups[0]?.offerings[0]
    expect(card?.maxed).toBe(true)
    expect(card?.remaining).toEqual([])
    expect(card?.levels).toEqual([])
  })

  it("degrades unknown offerings without inventing a cap or rewards", () => {
    const view = offeringView(new Map([[4, 5]]))
    const card = view.groups[0]?.offerings[0]
    expect(card?.unknown).toBe(true)
    expect(card?.maxLevel).toBeUndefined()
    expect(card?.remainingLevels).toBe(0)
    expect(card?.remaining).toEqual([])
    expect(view.count).toBe(1)
  })

  it("keeps missing exploration data distinct from an empty map", () => {
    const missing = offeringView(undefined)
    expect(missing.known).toBe(false)
    expect(missing.groups).toEqual([])

    const empty = offeringView(new Map())
    expect(empty.known).toBe(true)
    expect(empty.groups).toEqual([])
  })
})

describe("reward helpers", () => {
  it("combines duplicates and keeps a stable priority order", () => {
    const merged = combineItems([
      { key: "mora", count: 10 },
      { key: "primogem", count: 5 },
      { key: "mora", count: 20 },
    ])
    expect(merged).toEqual([
      { key: "primogem", count: 5 },
      { key: "mora", count: 30 },
    ])
  })

  it("splits headline items from the overflow count", () => {
    const items = ["a", "b", "c", "d", "e", "f"].map(key => ({ key, count: 1 }))
    expect(headlineRewards(items, 4)).toEqual({
      shown: items.slice(0, 4),
      extra: 2,
    })
  })
})
