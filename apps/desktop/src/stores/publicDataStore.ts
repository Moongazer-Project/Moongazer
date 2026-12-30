// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { useEffect } from "react"
import { create } from "zustand"
import { BUNDLED_PRESETS, setPresets } from "@/domain/gear"
import { BUNDLED_PARTY_PRESETS, partySourceFrom, setPartySource } from "@/domain/gearPartyPresets"
import { presetsFrom } from "@/domain/gearPresets"
import { BUNDLED_WISHES, setWishTable, wishTableFrom } from "@/domain/wishTable"
import {
  type Dataset,
  type Guides,
  type Locations,
  onManifestCheck,
  publicIndex,
} from "@/lib/backend/publicData"
import { reportUiError } from "@/lib/backend/uiErrors"
import { useVisible } from "@/lib/useVisible"

const RETRY = 5 * 60 * 1000
type State = {
  check: number
  markers: Locations
  guides: Guides
  /** The version of the default gear builds gone by; domain/gear.ts holds them. */
  presets: string
  /** The version of the recommended parties gone by; domain/gearPartyPresets.ts holds them. */
  teams: string
  /** The version of the wish data gone by; domain/wishTable.ts holds it. */
  wishes: string
  reading: Record<Dataset, boolean>
  failed: Record<Dataset, boolean>
  load: (kind: Dataset, check?: number) => Promise<void>
}

const lastCheck = { spincrystals: -1, characters: -1, gear: -1, teams: -1, wishes: -1 }
const nextRead = { spincrystals: 0, characters: 0, gear: 0, teams: 0, wishes: 0 }
const NONE = { spincrystals: false, characters: false, gear: false, teams: false, wishes: false }

type Held = Pick<State, "markers" | "guides" | "presets" | "teams" | "wishes">
const isHeld = (kind: Dataset, { markers, guides, presets, teams, wishes }: Held) =>
  kind === "gear"
    ? presets !== BUNDLED_PRESETS.version
    : kind === "teams"
      ? teams !== BUNDLED_PARTY_PRESETS.version
      : kind === "wishes"
        ? wishes !== BUNDLED_WISHES.version
        : Object.keys(kind === "spincrystals" ? markers : guides).length > 0

/**
 * What an index changes; the default gear builds, the recommended parties and the wish data are
 * gone by at once.
 */
function taken(index: NonNullable<Awaited<ReturnType<typeof publicIndex>>>): Partial<Held> {
  if ("teams" in index) {
    const teams = partySourceFrom(index.teams)
    setPartySource(teams)
    return { teams: teams.version }
  }
  if ("wishes" in index) {
    try {
      const wishes = wishTableFrom(index.wishes)
      setWishTable(wishes)
      return { wishes: wishes.version }
    } catch (error) {
      // Those gone by stay. Nothing the player can see to, so it only goes to the log.
      void reportUiError(error)
      return {}
    }
  }
  if (!("gear" in index)) return index
  const presets = presetsFrom(index.gear)
  setPresets(presets)
  return { presets: presets.version }
}

/** The indexes are public. Changing the active account does not invalidate any. */
export const usePublicDataStore = create<State>((set, get) => ({
  check: 0,
  markers: {},
  guides: {},
  presets: BUNDLED_PRESETS.version,
  teams: BUNDLED_PARTY_PRESETS.version,
  wishes: BUNDLED_WISHES.version,
  reading: NONE,
  failed: NONE,
  load: async (kind, check = get().check) => {
    if (typeof document !== "undefined" && document.hidden) return
    if (get().reading[kind] || (lastCheck[kind] === check && Date.now() < nextRead[kind])) return
    set(s => ({ reading: { ...s.reading, [kind]: true } }))
    lastCheck[kind] = check
    try {
      if (!isHeld(kind, get())) {
        const cached = await publicIndex(kind, false)
        if (cached) set(taken(cached))
      }
      if (typeof document !== "undefined" && document.hidden) {
        lastCheck[kind] = -1
        return
      }
      const index = await publicIndex(kind, true)
      if (index) set(taken(index))
      set(s => ({ failed: { ...s.failed, [kind]: false } }))
    } catch {
      set(s => ({ failed: { ...s.failed, [kind]: true } }))
    } finally {
      nextRead[kind] = Date.now() + RETRY
      set(s => ({ reading: { ...s.reading, [kind]: false } }))
    }
  },
}))

/** Keep checks made in the tray separate from demand for a particular index. */
export function watchPublicData() {
  void onManifestCheck(() => {
    usePublicDataStore.setState(s => ({ check: s.check + 1 }))
  }).catch(() => {
    // The next visit can still read the manifest directly through the backend.
    usePublicDataStore.setState({
      failed: { spincrystals: true, characters: true, gear: true, teams: true, wishes: true },
    })
  })
}

export function usePublicIndex(kind: Dataset, enabled: boolean) {
  const visible = useVisible()
  const check = usePublicDataStore(s => s.check)
  const reading = usePublicDataStore(s => s.reading[kind])
  const failed = usePublicDataStore(s => s.failed[kind])
  useEffect(() => {
    // A new manifest can arrive during the first download. Recheck when it
    // finishes, but only if the page is still visible and still needs the index.
    if (!enabled || !visible || reading) return
    const load = () => void usePublicDataStore.getState().load(kind, check)
    load()
    if (!failed) return
    const timer = setInterval(load, RETRY)
    return () => clearInterval(timer)
  }, [kind, enabled, visible, reading, failed, check])
}
