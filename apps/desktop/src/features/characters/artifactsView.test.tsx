// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { artifactMarks } from "@/domain/artifactMark"
import type { Artifact, Character, SlotKey } from "@/domain/good"
import { text } from "@/i18n"

// The router reads the hash and listens for changes when loaded; tests run without a window.
vi.stubGlobal("location", { hash: "" })
vi.stubGlobal("addEventListener", () => {})
const { ArtifactsView } = await import("./ArtifactsView")

const t = text.characterDetail

const piece = (slotKey: SlotKey, changes: Partial<Artifact> = {}): Artifact => ({
  setKey: "FakeSet",
  slotKey,
  level: 20,
  rarity: 5,
  mainStatKey: "hp",
  location: "FakeHero",
  lock: false,
  substats: [],
  unactivatedSubstats: [],
  astralMark: false,
  elixirCrafted: false,
  ...changes,
})

const view = (props: Partial<Parameters<typeof ArtifactsView>[0]> = {}) =>
  renderToStaticMarkup(
    <ArtifactsView
      characterKey="FakeHero"
      artifacts={[piece("flower"), piece("plume")]}
      marks={undefined}
      swaps={new Map()}
      {...props}
    />,
  )

describe("ArtifactsView", () => {
  it("boxes each piece's icon in the colors of its rarity", () => {
    const html = view({ artifacts: [piece("flower"), piece("plume", { rarity: 4 })] })
    expect(html).toContain("from-(--rarity-5-from)")
    expect(html).toContain("from-(--rarity-4-from)")
  })

  it("says that nothing is worn", () => {
    expect(view({ artifacts: [] })).toContain(text.characters.noArtifacts)
  })

  it("marks the pieces the optimizer would change, with a number where there is one", () => {
    expect(view()).not.toContain(t.swappable)
    const html = view({
      swaps: new Map<SlotKey, string | undefined>([
        ["flower", "+3.9%"],
        ["plume", undefined],
      ]),
    })
    expect(html.split(t.swappable)).toHaveLength(3)
    expect(html).toContain("+3.9%")
  })

  it("marks the lowest score only where the pieces differ", () => {
    const character = { key: "FakeHero", constellation: 0 } as Character
    const low = (artifacts: Artifact[]) =>
      view({ artifacts, marks: artifactMarks(character, undefined, artifacts) }).includes(
        "rounded-[2px] bg-(--warn)",
      )
    const good = piece("plume", { substats: [{ key: "critRate_", value: 6.6 }] })
    expect(low([piece("flower"), good])).toBe(true)
    expect(low([good])).toBe(false)
  })

  it("counts each piece's effective rolls so that they add up to the total", () => {
    const character = { key: "FakeHero", constellation: 0 } as Character
    const crit = { key: "critRate_", value: 6.6 }
    const def = { key: "def", value: 21 }
    const artifacts = [
      piece("flower", { substats: [crit, def] }),
      piece("plume", { mainStatKey: "atk", substats: [crit] }),
    ]
    const marks = artifactMarks(character, undefined, artifacts)
    const html = view({ artifacts, marks })
    expect(html.split(`>2.0</span> / ≈3.1`)).toHaveLength(2)
    expect(html.split(`>2.0</span> / ≈2.0`)).toHaveLength(2)
    expect(html).toContain(`${t.rollsShort} 4.0 ${t.rollsOf("≈5.1")}`)
  })
})
