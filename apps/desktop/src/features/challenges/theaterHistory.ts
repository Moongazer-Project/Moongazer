// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { useEffect, useMemo, useState } from "react"
import { type TheaterSight, theaterSights } from "@/domain/theaterBook"
import { isHead, toBackendError } from "@/lib/backend"
import { getTheaterHistory, type TheaterRow } from "@/lib/backend/theater"
import { shownGroup, useAccountStore, useCurrentAccount } from "@/stores/accountStore"

/** What the kept exports say of the theater: none of both while they are read. */
type TheaterHistory = { sights?: TheaterSight[]; error?: string }

/** What was read of the kept exports `ids` of the account with the UID `account`. */
type Read = { account: number | null; ids: string } & ({ rows: TheaterRow[] } | { error: string })

/**
 * What of `read` is for the account `account` with the kept exports `ids`. The rows of the
 * account's earlier exports stand until the new ones are read; another account's never do, and an
 * error only for the exports it was of.
 */
export function standingRead(read: Read | undefined, account: number | null, ids: string) {
  if (!read || (read.ids !== ids && read.account !== account)) return undefined
  return "error" in read && read.ids !== ids ? undefined : read
}

/** The last read: the page opened again shows at once. New exports change what is asked. */
let last: { ids: string; rows: TheaterRow[] } | undefined

/**
 * What every export the shown account still keeps says of the Imaginarium Theater, and what the
 * shown snapshot does. Read once `wanted`, and again when the account keeps a new export: what
 * was read before stays until then, so that the page does not start over at each new snapshot.
 */
export function useTheaterHistory(wanted: boolean): TheaterHistory {
  const { snapshot, list, account } = useCurrentAccount()
  const ids = list
    .filter(s => !isHead(s) && s.hasRaw)
    .map(s => s.id)
    .join(",")
  // The account's UID, not the snapshot's, which is missing where the export had none.
  const shown = useAccountStore(s => shownGroup(s)?.uid ?? null)
  const [read, setRead] = useState<Read | undefined>(() =>
    last?.ids === ids ? { account: shown, ids, rows: last.rows } : undefined,
  )

  useEffect(() => {
    if (!wanted) return
    if (ids === "" || last?.ids === ids) {
      setRead({ account: shown, ids, rows: last?.ids === ids ? last.rows : [] })
      return
    }
    let active = true
    void getTheaterHistory(ids.split(",").map(Number)).then(
      rows => {
        last = { ids, rows }
        if (active) setRead({ account: shown, ids, rows })
      },
      error => {
        if (active) setRead({ account: shown, ids, error: toBackendError(error).message })
      },
    )
    return () => {
      active = false
    }
  }, [wanted, shown, ids])

  const own = account?.endgame?.theater
  const takenAt = snapshot?.takenAt
  return useMemo((): TheaterHistory => {
    const standing = standingRead(read, shown, ids)
    if (!standing) return {}
    if ("error" in standing) return { error: standing.error }
    return {
      sights: theaterSights(
        standing.rows,
        takenAt === undefined ? undefined : { takenAt, theater: own },
      ),
    }
  }, [read, shown, ids, own, takenAt])
}
