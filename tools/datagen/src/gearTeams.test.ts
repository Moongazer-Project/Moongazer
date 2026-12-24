// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import assert from "node:assert/strict"
import { test } from "node:test"
import { checkGearTeams, type GearTeam } from "./gearTeams.ts"

const presetIds = new Map([
  ["HuTao", new Set(["mg-HuTao-a"])],
  ["Xingqiu", new Set(["mg-Xingqiu-a"])],
  ["Yelan", new Set<string>()],
  ["TravelerDendro", new Set<string>()],
  ["TravelerPyro", new Set<string>()],
])
const team = (change: Partial<GearTeam> = {}): GearTeam => ({
  id: "mg-HuTao-vaporize",
  name: { zh: "x", en: "Hu Tao Vaporize" },
  slots: [
    { id: "main", picks: [{ character: "HuTao", build: "mg-HuTao-a" }] },
    {
      id: "hydro",
      picks: [
        { character: "Xingqiu", erFloor: 180, erFloorAt: [{ constellation: 6, erFloor: 0 }] },
        { character: "Yelan", constellation: 2, erFloorAt: [{ constellation: 1 }] },
      ],
    },
  ],
  ...change,
})
const check = (...teams: GearTeam[]) => checkGearTeams(teams, presetIds)

test("parties that keep the rules pass", () => {
  check(team(), team({ id: "mg-HuTao-other" }))
})

test("an empty list and a repeated or malformed id do not", () => {
  assert.throws(() => check(), /no recommended party/)
  assert.throws(() => check(team(), team()), /twice/)
  assert.throws(() => check(team({ id: "has space" })), /bad party id/)
})

test("a party needs both names and two to four slots", () => {
  assert.throws(() => check(team({ name: { zh: "", en: "x" } })), /zh name/)
  assert.throws(() => check(team({ name: { zh: "x", en: "x".repeat(41) } })), /en name/)
  assert.throws(() => check(team({ slots: team().slots.slice(0, 1) })), /2 to 4 slots/)
})

test("a slot needs an id of its own and picks, each character once", () => {
  const [main, hydro] = team().slots
  assert.ok(main && hydro)
  assert.throws(() => check(team({ slots: [main, { ...hydro, id: "main" }] })), /slot main twice/)
  assert.throws(() => check(team({ slots: [main, { ...hydro, id: "Hydro" }] })), /bad id/)
  assert.throws(() => check(team({ slots: [main, { id: "hydro", picks: [] }] })), /no pick/)
  const twice = { id: "hydro", picks: [{ character: "Yelan" }, { character: "Yelan" }] }
  assert.throws(() => check(team({ slots: [main, twice] })), /Yelan twice/)
})

test("a pick is a known character, geared by a default build of its own", () => {
  const [main] = team().slots
  assert.ok(main)
  const withPick = (pick: GearTeam["slots"][number]["picks"][number]) =>
    team({ slots: [main, { id: "hydro", picks: [pick] }] })
  assert.throws(() => check(withPick({ character: "Nobody" })), /unknown Nobody/)
  assert.throws(
    () => check(withPick({ character: "Xingqiu", build: "mg-HuTao-a" })),
    /not a default/,
  )
  assert.throws(() => check(withPick({ character: "Xingqiu", erFloor: 401 })), /outside 0 to 400/)
  assert.throws(() => check(withPick({ character: "Xingqiu", erFloor: 120.5 })), /whole number/)
  const steps = [{ constellation: 2 }, { constellation: 2, erFloor: 100 }]
  assert.throws(() => check(withPick({ character: "Xingqiu", erFloorAt: steps })), /out of order/)
  assert.throws(() => check(withPick({ character: "Xingqiu", erFloorAt: [] })), /no list/)
})

test("a pick can take constellations, 1 to 6, unless it is the first of its slot", () => {
  const [main] = team().slots
  assert.ok(main)
  const taking = (constellation: unknown, first = "Xingqiu") =>
    team({
      slots: [
        main,
        { id: "hydro", picks: [{ character: first }, { character: "Yelan", constellation }] },
      ] as GearTeam["slots"],
    })
  check(taking(1), team({ ...taking(6), id: "mg-HuTao-other" }))
  for (const bad of [0, 7, -1, "2", null]) {
    assert.throws(() => check(taking(bad)), /outside 1 to 6/)
  }
  assert.throws(() => check(taking(1.5)), /whole number/)
  const first = { id: "hydro", picks: [{ character: "Xingqiu", constellation: 1 }] }
  assert.throws(() => check(team({ slots: [main, first] })), /a first pick/)
  const lead = { id: "main", picks: [{ character: "HuTao", constellation: 1 }] }
  assert.throws(() => check(team({ slots: [lead, first] })), /a first pick/)
})

test("the first picks of a party are different characters", () => {
  const [main] = team().slots
  assert.ok(main)
  const again = { id: "second", picks: [{ character: "HuTao" }, { character: "Yelan" }] }
  assert.throws(() => check(team({ slots: [main, again] })), /first pick of two slots/)
})

test("a Traveler of any element is one character", () => {
  const [main] = team().slots
  assert.ok(main)
  const dendro = { id: "one", picks: [{ character: "TravelerDendro" }] }
  const pyro = { id: "two", picks: [{ character: "TravelerPyro" }] }
  check(team({ slots: [main, dendro] }))
  assert.throws(() => check(team({ slots: [main, dendro, pyro] })), /first pick of two slots/)
  const both = { id: "one", picks: [...dendro.picks, ...pyro.picks] }
  assert.throws(() => check(team({ slots: [main, both] })), /TravelerPyro twice/)
})
