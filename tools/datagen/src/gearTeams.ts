// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

/** The recommended parties that come with the app, and the rules every reader of them relies on. */

export type GearTeamPick = {
  /** A character's GOOD key. */
  character: string
  /**
   * The fewest constellations of the character it takes to stand in the slot, 1 to 6; none for
   * any. Never on a slot's first pick: that is who the slot is meant for, whoever has it.
   */
  constellation?: number
  /** The default build it is geared by in this party: the id of one of the character's. */
  build?: string
  /** Its least Energy Recharge in this party, in place of the build's; 0 for none. */
  erFloor?: number
  /**
   * Where constellations change that, at least one, the fewest first; one without erFloor asks
   * for none.
   */
  erFloorAt?: { constellation: number; erFloor?: number }[]
}

export type GearTeam = {
  /** What a saved party remembers it by: never changed once released. */
  id: string
  name: { zh: string; en: string }
  /**
   * Two to four places, the main damage dealer's first. A place's picks are in order of preference:
   * the first is who it is meant for, the others stand in.
   */
  slots: { id: string; picks: GearTeamPick[] }[]
}

const TEAM_ID = /^[A-Za-z0-9-]{1,64}$/
const SLOT_ID = /^[a-z0-9-]{1,32}$/
const NAME_LENGTH = 40
const FLOOR_TOP = 400
const HIGHEST_CONSTELLATION = 6

/** The app seats any Traveler as one character, whatever the element. */
const seated = (character: string) => (character.startsWith("Traveler") ? "Traveler" : character)

const isWhole = (value: unknown, top: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= top

/**
 * Throws at the first rule the parties break. `presetIds` has the ids of each known character's
 * default builds, by character key.
 */
export function checkGearTeams(
  teams: readonly GearTeam[],
  presetIds: ReadonlyMap<string, ReadonlySet<string>>,
): void {
  if (!Array.isArray(teams) || teams.length === 0) throw new Error("no recommended party")
  // The server turns down a file with a fraction anywhere, in a field it does not know too.
  JSON.stringify(teams, (key, value: unknown) => {
    if (typeof value === "number" && !Number.isInteger(value)) {
      throw new Error(`recommended parties: ${key} is not a whole number`)
    }
    return value
  })
  const ids = new Set<string>()
  for (const { id, name, slots } of teams) {
    if (typeof id !== "string" || !TEAM_ID.test(id)) throw new Error(`bad party id ${String(id)}`)
    const fail = (why: string): never => {
      throw new Error(`party ${id} ${why}`)
    }
    if (ids.has(id)) fail("is there twice")
    ids.add(id)
    for (const language of ["zh", "en"] as const) {
      const said: unknown = name?.[language]
      if (typeof said !== "string" || said === "" || [...said].length > NAME_LENGTH) {
        fail(`needs a ${language} name of up to ${NAME_LENGTH} characters`)
      }
    }
    if (!Array.isArray(slots) || slots.length < 2 || slots.length > 4) fail("needs 2 to 4 slots")
    const slotIds = new Set<string>()
    const firsts = new Set<string>()
    for (const slot of slots) {
      if (typeof slot?.id !== "string" || !SLOT_ID.test(slot.id)) fail("has a slot with a bad id")
      if (slotIds.has(slot.id)) fail(`has slot ${slot.id} twice`)
      slotIds.add(slot.id)
      const { picks } = slot
      if (!Array.isArray(picks) || picks.length === 0) fail(`has no pick for slot ${slot.id}`)
      const listed = new Set<string>()
      for (const pick of picks) {
        const builds = presetIds.get(pick?.character)
        if (!builds) {
          throw new Error(
            `party ${id} picks unknown ${String(pick?.character)} for slot ${slot.id}`,
          )
        }
        const { character, constellation, build, erFloor, erFloorAt } = pick
        if (listed.has(seated(character))) fail(`picks ${character} twice for slot ${slot.id}`)
        listed.add(seated(character))
        if (constellation !== undefined) {
          if (!isWhole(constellation, HIGHEST_CONSTELLATION) || constellation < 1) {
            fail(`takes ${character} at constellations outside 1 to ${HIGHEST_CONSTELLATION}`)
          }
          if (pick === picks[0]) fail(`takes constellations for ${character}, a first pick`)
        }
        if (build !== undefined && !builds.has(build)) {
          fail(`gears ${character} by ${String(build)}, not a default build of it`)
        }
        if (erFloor !== undefined && !isWhole(erFloor, FLOOR_TOP)) {
          fail(`asks ${character} for a recharge outside 0 to ${FLOOR_TOP}`)
        }
        if (erFloorAt !== undefined && (!Array.isArray(erFloorAt) || erFloorAt.length === 0)) {
          fail(`has no list of constellations for ${character}`)
        }
        let last = -1
        for (const step of erFloorAt ?? []) {
          const isNext = isWhole(step?.constellation, HIGHEST_CONSTELLATION)
          if (!isNext || step.constellation <= last) {
            fail(`has ${character}'s constellations out of order`)
          }
          last = step.constellation
          if (step.erFloor !== undefined && !isWhole(step.erFloor, FLOOR_TOP)) {
            fail(`asks ${character} for a recharge outside 0 to ${FLOOR_TOP}`)
          }
        }
      }
      // A party can be filled by its first picks alone.
      const [first] = picks
      if (first && firsts.has(seated(first.character))) {
        fail(`has ${first.character} as the first pick of two slots`)
      }
      if (first) firsts.add(seated(first.character))
    }
  }
}
