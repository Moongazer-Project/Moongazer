// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { CITIES } from "@/domain/overviewData"

/** One reward in a level's list. Keys are looked up in the text table. */
export type RewardItem = { key: string; count: number }

export type OfferingLevelReward = { level: number; items: RewardItem[] }

export type OfferingCard = {
  id: number
  name: string
  level: number
  /** Missing when the reward table has not been filled in yet. */
  maxLevel?: number
  remainingLevels: number
  /** Everything from the next level to the cap, summed by item. */
  remaining: RewardItem[]
  /** Only the levels still ahead, in order. */
  levels: OfferingLevelReward[]
  maxed: boolean
  unknown: boolean
}

export type OfferingGroup = { cityId: number; cityName: string; offerings: OfferingCard[] }

export type OfferingView = {
  groups: OfferingGroup[]
  count: number
  remainingLevels: number
  primogems: number
  /** False when the snapshot has no exploration data at all. */
  known: boolean
}

type OfferingDef = { maxLevel: number; rewards: (level: number) => RewardItem[] }

const item = (key: string, count = 1): RewardItem => ({ key, count })

const REWARD_ORDER = [
  "primogem",
  "intertwinedFate",
  "acquaintedFate",
  "fragileResin",
  "crown",
  "sanctifyingElixir",
  "dreamSolvent",
  "gliderSnowWing",
  "nameCardSnowTree",
  "nameCardInazuma",
  "nameCardSumeru",
  "nameCardFontaine",
  "nameCardLumen",
  "nameCardSilong",
  "nameCardNatlan",
  "nameCardGanlan",
  "furnishing",
  "layoutInazuma",
  "furnishingInazuma",
  "furnishingSumeru",
  "furnishingFontaine",
  "furnishingSilong",
  "furnishingNatlan",
  "blueprintHeatingBottle",
  "blueprintFrostTree",
  "northBilletBox",
  "northBilletSword",
  "northBilletClaymore",
  "northBilletPolearm",
  "northBilletCatalyst",
  "northBilletBow",
  "centralBilletSword",
  "centralBilletClaymore",
  "centralBilletPolearm",
  "centralBilletCatalyst",
  "centralBilletBow",
  "natlanBilletSword",
  "natlanBilletClaymore",
  "natlanBilletPolearm",
  "natlanBilletCatalyst",
  "natlanBilletBow",
  "keyInazuma",
  "keySumeru",
  "keyFontaine",
  "keyNatlan",
  "keyNodkrai",
  "keyMoon",
  "keySnezhnaya",
  "philoFuushi",
  "philoElegance",
  "philoLight",
  "philoAdmonition",
  "philoIngenuity",
  "philoPraxis",
  "philoEquity",
  "philoJustice",
  "philoOrder",
  "philoProsperity",
  "philoDiligence",
  "philoGold",
  "guideAdmonition",
  "guideIngenuity",
  "guidePraxis",
  "ironTalisman",
  "oasisGrace",
  "sunMight",
  "silverTalisman",
  "oasisGrief",
  "sunDream",
  "heroWit",
  "sanctifyingOil",
  "enhancementOre",
  "adventureExp",
  "mora",
] as const

const RANK = new Map<string, number>(REWARD_ORDER.map((key, index) => [key, index]))

function sortItems(items: RewardItem[]): RewardItem[] {
  return [...items].sort(
    (a, b) => (RANK.get(a.key) ?? REWARD_ORDER.length) - (RANK.get(b.key) ?? REWARD_ORDER.length),
  )
}

export function combineItems(items: readonly RewardItem[]): RewardItem[] {
  const totals = new Map<string, number>()
  for (const entry of items) {
    totals.set(entry.key, (totals.get(entry.key) ?? 0) + entry.count)
  }
  return sortItems([...totals].map(([key, count]) => ({ key, count })))
}

const OLD_FIXED = (level: number, alternateAtCap: boolean) => {
  if (alternateAtCap && (level === 40 || level === 50)) {
    return [item("dreamSolvent"), item("enhancementOre", 10), item("mora", 50000)]
  }
  return [item("adventureExp", 200), item("enhancementOre", 10), item("mora", 50000)]
}

const NATLAN_FIXED = (level: number) => {
  const base = [item("sanctifyingOil", 5), item("primogem", 50)]
  if (level === 50) return [...base, item("furnishing")]
  return [item("adventureExp", 200), ...base]
}

const TRIBE_FIXED = () => [
  item("adventureExp", 200),
  item("sanctifyingOil", 5),
  item("primogem", 50),
]

const NORTH_BILLETS = [
  "northBilletSword",
  "northBilletClaymore",
  "northBilletPolearm",
  "northBilletCatalyst",
  "northBilletBow",
]

const CENTRAL_BILLETS = [
  "centralBilletSword",
  "centralBilletClaymore",
  "centralBilletPolearm",
  "centralBilletCatalyst",
  "centralBilletBow",
]

const NATLAN_BILLETS = [
  "natlanBilletSword",
  "natlanBilletClaymore",
  "natlanBilletPolearm",
  "natlanBilletCatalyst",
  "natlanBilletBow",
]

type Cycle50 = {
  philo: [string, string, string]
  billets: string[]
  key: string
  nameCard: string
  furnishing: string
  capLayout?: string
}

function cycle50Rewards(level: number, cfg: Cycle50): RewardItem[] {
  const decade = Math.floor((level - 1) / 10)
  const pos = ((level - 1) % 10) + 1
  const billet = cfg.billets[decade % cfg.billets.length] ?? cfg.billets[0] ?? ""
  switch (pos) {
    case 1:
      return [item("fragileResin")]
    case 2:
      return [item("acquaintedFate", 2)]
    case 3:
      return [item(cfg.philo[0], 2)]
    case 4:
      return [item(billet)]
    case 5:
      return [item("crown")]
    case 6:
      return [item(cfg.philo[1], 2)]
    case 7:
      return [item("acquaintedFate", 2)]
    case 8:
      return [item(level === 48 ? cfg.nameCard : cfg.key)]
    case 9:
      return [item(cfg.philo[2], 2)]
    case 10: {
      const out = [item("intertwinedFate", 2)]
      if (level === 40 && cfg.capLayout) out.unshift(item(cfg.capLayout))
      if (level === 50) out.unshift(item(cfg.furnishing))
      return out
    }
    default:
      return []
  }
}

function oldCycleOffering(cfg: Cycle50): OfferingDef {
  return {
    maxLevel: 50,
    rewards: level => [...cycle50Rewards(level, cfg), ...OLD_FIXED(level, true)],
  }
}

const FROST_TREE: Record<number, RewardItem[]> = {
  1: [item("acquaintedFate")],
  2: [item("acquaintedFate")],
  3: [item("heroWit", 5)],
  4: [item("blueprintHeatingBottle")],
  5: [item("acquaintedFate", 2)],
  6: [item("intertwinedFate", 2)],
  7: [item("heroWit", 5)],
  8: [item("northBilletPolearm")],
  9: [item("nameCardSnowTree")],
  10: [item("blueprintFrostTree")],
  11: [item("crown")],
  12: [item("gliderSnowWing")],
}

const LUMEN_STONE: Record<number, RewardItem[]> = {
  1: [item("fragileResin")],
  2: [item("acquaintedFate", 2)],
  3: [item("philoProsperity", 2)],
  4: [item("crown")],
  5: [item("philoDiligence", 2)],
  6: [item("acquaintedFate", 2)],
  7: [item("philoGold", 2)],
  8: [item("intertwinedFate", 2)],
  9: [item("northBilletBox")],
  10: [item("nameCardLumen")],
}

const SILONG: Record<number, RewardItem[]> = {
  1: [item("acquaintedFate", 2)],
  2: [item("philoProsperity", 2)],
  3: [item("crown")],
  4: [item("philoDiligence", 2)],
  5: [item("acquaintedFate", 2)],
  6: [item("philoGold", 2)],
  7: [item("intertwinedFate", 2)],
  8: [item("northBilletBox")],
  9: [item("furnishingSilong")],
  10: [item("nameCardSilong")],
}

const GANLAN: Record<number, RewardItem[]> = {
  1: [item("primogem", 100), item("mora", 50000), item("heroWit", 5)],
  2: [item("primogem", 100), item("mora", 50000), item("enhancementOre", 10)],
  3: [
    item("primogem", 100),
    item("philoAdmonition", 2),
    item("philoIngenuity", 2),
    item("philoPraxis", 2),
  ],
  4: [
    item("primogem", 100),
    item("guideAdmonition", 2),
    item("guideIngenuity", 2),
    item("guidePraxis", 2),
  ],
  5: [item("primogem", 100), item("ironTalisman", 2), item("oasisGrace", 2), item("sunMight", 2)],
  6: [
    item("primogem", 100),
    item("silverTalisman", 2),
    item("oasisGrief", 2),
    item("sunDream", 2),
    item("nameCardGanlan"),
  ],
}

function natlanCycle(level: number): RewardItem[] {
  const decade = Math.floor((level - 1) / 10)
  const pos = ((level - 1) % 10) + 1
  const billet = NATLAN_BILLETS[decade % NATLAN_BILLETS.length] ?? NATLAN_BILLETS[0] ?? ""
  switch (pos) {
    case 1:
    case 6:
      return [item("fragileResin")]
    case 2:
    case 4:
    case 7:
    case 9:
      return [item("acquaintedFate")]
    case 3:
      return [item(billet)]
    case 5:
      return [item("crown")]
    case 8:
      return [item(level === 48 ? "nameCardNatlan" : "keyNatlan")]
    case 10:
      return [item("sanctifyingElixir")]
    default:
      return []
  }
}

function tribeRewards(kind: "crown" | "keyNodkrai" | "keyMoon" | "keySnezhnaya"): OfferingDef {
  return {
    maxLevel: 5,
    rewards: level => {
      const special =
        level === 1
          ? [item("fragileResin")]
          : level === 2 || level === 4
            ? [item("acquaintedFate")]
            : level === 3
              ? [item(kind)]
              : level === 5
                ? [item("sanctifyingElixir"), item("furnishing")]
                : []
      return [...special, ...TRIBE_FIXED()]
    },
  }
}

const OFFERING_REWARDS: Record<number, OfferingDef> = {
  1: {
    maxLevel: 12,
    rewards: level => [...(FROST_TREE[level] ?? []), ...OLD_FIXED(level, false)],
  },
  2: oldCycleOffering({
    philo: ["philoFuushi", "philoElegance", "philoLight"],
    billets: NORTH_BILLETS,
    key: "keyInazuma",
    nameCard: "nameCardInazuma",
    furnishing: "furnishingInazuma",
    capLayout: "layoutInazuma",
  }),
  3: {
    maxLevel: 10,
    rewards: level => [...(LUMEN_STONE[level] ?? []), ...OLD_FIXED(level, false)],
  },
  5: oldCycleOffering({
    philo: ["philoAdmonition", "philoIngenuity", "philoPraxis"],
    billets: CENTRAL_BILLETS,
    key: "keySumeru",
    nameCard: "nameCardSumeru",
    furnishing: "furnishingSumeru",
  }),
  6: {
    maxLevel: 6,
    rewards: level => GANLAN[level] ?? [],
  },
  7: oldCycleOffering({
    philo: ["philoEquity", "philoJustice", "philoOrder"],
    billets: CENTRAL_BILLETS,
    key: "keyFontaine",
    nameCard: "nameCardFontaine",
    furnishing: "furnishingFontaine",
  }),
  8: {
    maxLevel: 10,
    rewards: level => [...(SILONG[level] ?? []), ...OLD_FIXED(level, false)],
  },
  9: {
    maxLevel: 50,
    rewards: level => [...natlanCycle(level), ...NATLAN_FIXED(level)],
  },
  10: tribeRewards("crown"),
  11: tribeRewards("keyNodkrai"),
  12: tribeRewards("keyNodkrai"),
  13: tribeRewards("crown"),
  14: tribeRewards("keyNodkrai"),
  15: tribeRewards("crown"),
  17: tribeRewards("keyMoon"),
  18: tribeRewards("crown"),
  20: tribeRewards("keySnezhnaya"),
  21: tribeRewards("crown"),
  22: tribeRewards("keySnezhnaya"),
  23: tribeRewards("keySnezhnaya"),
  24: tribeRewards("crown"),
}

/** Up to `limit` items, with the rest only counted. */
export function headlineRewards(items: readonly RewardItem[], limit = 5) {
  return { shown: items.slice(0, limit), extra: Math.max(0, items.length - limit) }
}

/**
 * Offerings the snapshot has opened, grouped by city in game order. Level 0
 * systems stay hidden, as on the overview's region tiles.
 */
export function offeringView(levels: ReadonlyMap<number, number> | undefined): OfferingView {
  if (!levels) {
    return { groups: [], count: 0, remainingLevels: 0, primogems: 0, known: false }
  }
  const groups: OfferingGroup[] = []
  let count = 0
  let remainingLevels = 0
  let primogems = 0
  for (const city of CITIES) {
    const cards: OfferingCard[] = []
    for (const offering of city.offerings) {
      const level = levels.get(offering.id) ?? 0
      if (level <= 0) continue
      count += 1
      const def = OFFERING_REWARDS[offering.id]
      if (!def) {
        cards.push({
          id: offering.id,
          name: offering.name,
          level,
          remainingLevels: 0,
          remaining: [],
          levels: [],
          maxed: false,
          unknown: true,
        })
        continue
      }
      const maxLevel = def.maxLevel
      const next = Array.from({ length: Math.max(0, maxLevel - level) }, (_, index) => {
        const at = level + index + 1
        return { level: at, items: sortItems(def.rewards(at)) }
      })
      const remaining = combineItems(next.flatMap(entry => entry.items))
      const rem = Math.max(0, maxLevel - level)
      const primogem = remaining.find(entry => entry.key === "primogem")?.count ?? 0
      remainingLevels += rem
      primogems += primogem
      cards.push({
        id: offering.id,
        name: offering.name,
        level,
        maxLevel,
        remainingLevels: rem,
        remaining,
        levels: next,
        maxed: rem === 0,
        unknown: false,
      })
    }
    if (cards.length > 0) {
      groups.push({ cityId: city.id, cityName: city.name, offerings: cards })
    }
  }
  return { groups, count, remainingLevels, primogems, known: true }
}
