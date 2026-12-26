// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { call, isNumber, isRecord, protocolError } from "@/lib/backend/shared"

/** One kept export's Imaginarium Theater state, unparsed. */
export type TheaterRow = { takenAt: number; theater: Record<string, unknown> }

function isRow(value: unknown): value is TheaterRow {
  return isRecord(value) && isNumber(value.takenAt) && isRecord(value.theater)
}

/**
 * The Imaginarium Theater's state in the kept exports of the snapshots `ids`, oldest first;
 * exports without it are left out.
 */
export async function getTheaterHistory(ids: readonly number[]): Promise<TheaterRow[]> {
  const value = await call("theater_history", { ids })
  if (Array.isArray(value) && value.every(isRow)) return value
  throw protocolError("theater history")
}
