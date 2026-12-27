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
    expect(view.cards.map(card => card.name)).toEqual(["蒙德", "稻妻"])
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
      stamina: 70,
      anemoSigil: 90,
      adventureExp: 2160,
    })
    expect(view.primogems).toBe(90)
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
