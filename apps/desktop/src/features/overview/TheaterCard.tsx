// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { Drama, Star } from "lucide-react"
import { ElementIcon } from "@/components/ElementIcon"
import { Tip } from "@/components/Tip"
import type { Account } from "@/domain/account"
import { allStars } from "@/domain/challenges"
import type { Zone } from "@/domain/gameTime"
import { theaterCast, theaterEnd, theaterLevelName } from "@/domain/overviewData"
import { text } from "@/i18n"
import { cn } from "@/lib/cn"
import { useNow } from "@/lib/useNow"
import { ChallengeFrame, ChallengeRow, Faces, RecordNote, RecordValue } from "./ChallengeFrame"
import { type ActState, theaterActs, timeLeft } from "./challenges"

const t = text.challenges

const STARS: Record<ActState, string> = {
  starred: "fill-current text-(--gold-fg)",
  passed: "fill-current text-muted opacity-40",
  ahead: "text-muted opacity-60",
}

/**
 * The snapshot's Imaginarium Theater season: the last act passed and its difficulty, each act's
 * Stella, and the season's cast. The export has no theater team.
 */
export function TheaterCard({ account, zone }: { account: Account; zone: Zone }) {
  const now = useNow()
  const record = account.endgame?.theater
  const frame = { hue: "var(--gold-fg)", icon: Drama, name: t.theater, zone }
  if (!record) {
    return <ChallengeFrame {...frame} record={<RecordNote>{text.snapshot.notRead}</RecordNote>} />
  }
  const end = theaterEnd(record.season, zone)
  // Seasons follow one another, so this one began when the one before it ended.
  const period = { left: timeLeft(end, now), start: theaterEnd(record.season - 1, zone), end }
  const cast = theaterCast(record.season)
  const played = record.acts > 0
  const level = record.level === undefined ? undefined : theaterLevelName(record.level)
  const acts = played ? theaterActs(record) : undefined
  return (
    <ChallengeFrame
      {...frame}
      period={period}
      done={played && allStars(record.stars, record.maxStars)}
      record={
        played ? (
          <Tip
            content={t.stars(record.stars, record.maxStars)}
            className="flex items-baseline gap-2 whitespace-nowrap"
          >
            <RecordValue>{t.theaterAct(record.acts)}</RecordValue>
            {level && <b className="font-semibold text-[12px]">{level}</b>}
          </Tip>
        ) : (
          <RecordNote>{t.notStarted}</RecordNote>
        )
      }
    >
      {acts && (
        <ChallengeRow label={t.stella}>
          <span className="flex items-center gap-0.5">
            {acts.map((state, i) => {
              const label = t.actStates[state](i + 1)
              return (
                <Tip
                  // biome-ignore lint/suspicious/noArrayIndexKey: an act's place is its identity
                  key={i}
                  role="img"
                  aria-label={label}
                  content={label}
                  className="flex"
                >
                  <Star aria-hidden strokeWidth={1.5} className={cn("size-3.5", STARS[state])} />
                </Tip>
              )
            })}
          </span>
        </ChallengeRow>
      )}
      {cast && (
        <>
          <ChallengeRow label={t.guests}>
            <Faces keys={cast.guests} gold />
            <ul aria-label={t.elements} className="ml-auto flex flex-none gap-1.5">
              {cast.elements.map(element => (
                <li key={element} className="flex">
                  <ElementIcon element={element} className="size-[18px] text-[10px]" />
                </li>
              ))}
            </ul>
          </ChallengeRow>
          <ChallengeRow label={t.openers}>
            <Faces keys={cast.openers} />
          </ChallengeRow>
        </>
      )}
    </ChallengeFrame>
  )
}
