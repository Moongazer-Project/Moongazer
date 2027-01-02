// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import type { RewardItem } from "@/domain/offerings"
import { CITIES } from "@/domain/overviewData"

export type StatueLevelReward = { level: number; items: RewardItem[] }

export type StatueCard = {
  id: number
  name: string
  level: number
  maxLevel: number
  remainingLevels: number
  remaining: RewardItem[]
  levels: StatueLevelReward[]
  maxed: boolean
}

export type StatueView = {
  cards: StatueCard[]
  count: number
  maxed: number
  remainingLevels: number
  primogems: number
  /** Account-wide Stamina bonus still available below the 240 cap; unset when exploration data is missing. */
  stamina: number | undefined
}

const SIGIL = [5, 5, 5, 10, 10, 10, 15, 15, 15]
const ADVENTURE_EXP = [80, 120, 160, 200, 240, 280, 320, 360, 400]
/** Per-level Stamina gains, shared across every nation's statues up to 240 total. */
const STAMINA = [7, 7, 8, 8, 8, 8, 8, 8, 8]
const STAMINA_CAP = STAMINA.reduce((sum, amount) => sum + amount, 0) * 2

type RegionDef = {
  maxLevel: number
  sigil: string
  primogems: number
}

/** Current caps and per-upgrade rewards from the public adventure-collection tables. */
const REGIONS: Record<number, RegionDef> = {
  1: { maxLevel: 10, sigil: "anemoSigil", primogems: 10 },
  2: { maxLevel: 10, sigil: "geoSigil", primogems: 10 },
  3: { maxLevel: 10, sigil: "electroSigil", primogems: 60 },
  4: { maxLevel: 10, sigil: "dendroSigil", primogems: 60 },
  5: { maxLevel: 10, sigil: "hydroSigil", primogems: 60 },
  6: { maxLevel: 10, sigil: "pyroSigil", primogems: 100 },
  7: { maxLevel: 10, sigil: "moonSigil", primogems: 100 },
  8: { maxLevel: 9, sigil: "cryoSigil", primogems: 100 },
}

const item = (key: string, count = 1): RewardItem => ({ key, count })

function upgradeItems(def: RegionDef, target: number): RewardItem[] {
  const index = target - 2
  if (index < 0 || index >= ADVENTURE_EXP.length) return []
  const out = [item("primogem", def.primogems)]
  out.push(item(def.sigil, SIGIL[index] ?? 0))
  out.push(item("adventureExp", ADVENTURE_EXP[index] ?? 0))
  return out
}

function staminaAtLevel(level: number): number {
  if (level <= 1) return 0
  return STAMINA.slice(0, Math.min(level - 1, STAMINA.length)).reduce(
    (sum, amount) => sum + amount,
    0,
  )
}

function sumRewards(levels: readonly StatueLevelReward[], sigil: string): RewardItem[] {
  let primogems = 0
  let sigils = 0
  let adventureExp = 0
  for (const entry of levels) {
    for (const reward of entry.items) {
      if (reward.key === "primogem") primogems += reward.count
      else if (reward.key === sigil) sigils += reward.count
      else if (reward.key === "adventureExp") adventureExp += reward.count
    }
  }
  const out: RewardItem[] = []
  if (primogems > 0) out.push(item("primogem", primogems))
  if (sigils > 0) out.push(item(sigil, sigils))
  if (adventureExp > 0) out.push(item("adventureExp", adventureExp))
  return out
}

/** Unlocked Statues of The Seven, one card per nation in game order. */
export function statueView(levels: ReadonlyMap<number, number> | undefined): StatueView {
  if (!levels) {
    return { cards: [], count: 0, maxed: 0, remainingLevels: 0, primogems: 0, stamina: undefined }
  }
  const cards: StatueCard[] = []
  let maxed = 0
  let remainingLevels = 0
  let primogems = 0
  let earnedStamina = 0
  for (const city of CITIES) {
    const level = levels.get(city.id) ?? 0
    const def = REGIONS[city.id]
    if (level <= 0 || !def) continue
    earnedStamina += staminaAtLevel(Math.min(level, def.maxLevel))
    const next = Array.from({ length: Math.max(0, def.maxLevel - level) }, (_, index) => {
      const at = level + index + 1
      return { level: at, items: upgradeItems(def, at) }
    })
    const remaining = sumRewards(next, def.sigil)
    const rem = next.length
    const primogem = remaining.find(entry => entry.key === "primogem")?.count ?? 0
    if (rem === 0) maxed += 1
    remainingLevels += rem
    primogems += primogem
    cards.push({
      id: city.id,
      name: city.name,
      level,
      maxLevel: def.maxLevel,
      remainingLevels: rem,
      remaining,
      levels: next,
      maxed: rem === 0,
    })
  }
  return {
    cards,
    count: cards.length,
    maxed,
    remainingLevels,
    primogems,
    stamina: Math.max(0, STAMINA_CAP - earnedStamina),
  }
}
