// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { describe, expect, it } from "vitest"
import { standingRead } from "./theaterHistory"

const rows = [{ takenAt: 1, theater: { season: 30 } }]

describe("what stands of the theater's last read", () => {
  it("keeps an account's rows while its new exports are read", () => {
    const read = { account: 1, ids: "4,5", rows }
    expect(standingRead(read, 1, "4,5")).toBe(read)
    expect(standingRead(read, 1, "4,5,6")).toBe(read)
  })

  it("has nothing of another account, with or without a UID in its exports", () => {
    expect(standingRead({ account: 1, ids: "4,5", rows }, 2, "7,8")).toBeUndefined()
    expect(standingRead({ account: null, ids: "4,5", rows }, 2, "7,8")).toBeUndefined()
    expect(standingRead(undefined, 1, "4,5")).toBeUndefined()
  })

  it("lets an error stand only for the exports it was of", () => {
    const failed = { account: 1, ids: "4,5", error: "made-up failure" }
    expect(standingRead(failed, 1, "4,5")).toBe(failed)
    expect(standingRead(failed, 1, "4,5,6")).toBeUndefined()
  })
})
