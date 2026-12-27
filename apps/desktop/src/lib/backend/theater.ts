// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { call, isNumber, isRecord, protocolError } from "@/lib/backend/shared"

/** One export's Imaginarium Theater state, unparsed, and when the export was read. */
export type TheaterRow = { takenAt: number; theater: Record<string, unknown> }

function isRow(value: unknown): value is TheaterRow {
  return isRecord(value) && isNumber(value.takenAt) && isRecord(value.theater)
}

/**
 * What the exports of the account `uid` say of the Imaginarium Theater, oldest first: the seasons
 * kept of the exports that are gone, and the state in the kept exports of the snapshots `ids`;
 * exports without it are left out.
 */
export async function getTheaterHistory(
  uid: number | null,
  ids: readonly number[],
): Promise<TheaterRow[]> {
  const value = await call("theater_history", { uid, ids })
  if (Array.isArray(value) && value.every(isRow)) return value
  throw protocolError("theater history")
}
