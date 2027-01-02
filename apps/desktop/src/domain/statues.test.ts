// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { describe, expect, it } from "vitest"
import type { RewardItem } from "@/domain/offerings"
import { statueView } from "@/domain/statues"

const amounts = (items: readonly RewardItem[]) =>
  Object.fromEntries(items.map(entry => [entry.key, entry.count]))

describe("statueView", () => {
  it("hides locked statues and keeps nations in game order", () => {
    const view = statueView(
      new Map([
        [3, 8],
        [1, 6],
        [2, 0],
      ]),
    )
    expect(view.cards.map(card => card.id)).toEqual([1, 3])
    expect(view.count).toBe(2)
  })

  it("sums remaining upgrades to the cap with the right regional rewards", () => {
    const view = statueView(new Map([[1, 1]]))
    const card = view.cards[0]
    expect(card?.maxLevel).toBe(10)
    expect(card?.remainingLevels).toBe(9)
    expect(card?.levels[0]?.level).toBe(2)
    expect(amounts(card?.remaining ?? [])).toEqual({
      primogem: 90,
      anemoSigil: 90,
      adventureExp: 2160,
    })
    expect(view.primogems).toBe(90)
    expect(view.stamina).toBe(140)
  })

  it("uses the different primogem rate for later nations", () => {
    const view = statueView(
      new Map([
        [3, 3],
        [6, 9],
      ]),
    )
    expect(view.primogems).toBe(60 * 7 + 100)
    const inazuma = view.cards[0]
    expect(amounts(inazuma?.remaining ?? [])).toMatchObject({ electroSigil: 80 })
    expect(inazuma?.remaining.some(entry => entry.key === "stamina")).toBe(false)
    expect(view.stamina).toBe(64)
  })

  it("tracks stamina as one account-wide allowance", () => {
    const fresh = statueView(
      new Map([
        [1, 1],
        [3, 1],
      ]),
    )
    expect(fresh.stamina).toBe(140)
    expect(fresh.cards.every(card => !card.remaining.some(entry => entry.key === "stamina"))).toBe(
      true,
    )

    const partial = statueView(new Map([[1, 5]]))
    expect(partial.stamina).toBe(110)

    const capped = statueView(
      new Map([
        [1, 9],
        [2, 10],
        [3, 10],
      ]),
    )
    expect(capped.stamina).toBe(0)
  })

  it("keeps missing exploration data distinct from an empty map", () => {
    const missing = statueView(undefined)
    expect(missing.stamina).toBeUndefined()
    expect(missing.cards).toEqual([])

    const empty = statueView(new Map())
    expect(empty.stamina).toBe(140)
  })

  it("treats Snezhnaya as capped at level 9", () => {
    const view = statueView(new Map([[8, 8]]))
    const card = view.cards[0]
    expect(card?.maxLevel).toBe(9)
    expect(card?.remainingLevels).toBe(1)
    expect(amounts(card?.remaining ?? [])).toMatchObject({
      primogem: 100,
      cryoSigil: 15,
      adventureExp: 360,
    })

    const capped = statueView(new Map([[8, 9]]))
    expect(capped.cards[0]?.maxed).toBe(true)
    expect(capped.maxed).toBe(1)
  })

  it("counts maxed statues in the summary", () => {
    const view = statueView(
      new Map([
        [1, 10],
        [2, 10],
        [6, 10],
      ]),
    )
    expect(view.maxed).toBe(3)
    expect(view.remainingLevels).toBe(0)
    expect(view.primogems).toBe(0)
  })
})
