// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { Skull } from "lucide-react"
import { Tip } from "@/components/Tip"
import type { Account } from "@/domain/account"
import { currentStygian } from "@/domain/challenges"
import { serverMonthDay, type Zone } from "@/domain/gameTime"
import { type StygianEnemy, stygianSeasons } from "@/domain/overviewData"
import { text } from "@/i18n"
import { formatDateTime } from "@/lib/format"
import { useNow } from "@/lib/useNow"
import {
  ChallengeFrame,
  ChallengeRow,
  EnemyIcon,
  Faces,
  RecordNote,
  RecordValue,
} from "./ChallengeFrame"
import { fightTime, stygianSummary, timeLeft, timeToOpen } from "./challenges"

const t = text.challenges

type Props = { account: Account; takenAt: number; zone: Zone }

/**
 * The Stygian Onslaught season running now, or the next one between two: the best record's
 * difficulty and time with a row for each fight, the enemy, who fought and how long; until it is
 * played, the season's enemies by name.
 */
export function StygianCard({ account, takenAt, zone }: Props) {
  const now = useNow()
  const records = account.endgame?.stygian
  const { begin, end, opens, season, record, cleared } = currentStygian(
    records,
    stygianSeasons(zone),
    now,
    account.events,
  )
  const frame = { hue: "var(--purple-fg)", icon: Skull, name: t.stygian, zone }
  const enemies = season?.enemies.map(enemy => <EnemyRow key={enemy.name} enemy={enemy} />)
  if (opens !== undefined) {
    return (
      <ChallengeFrame
        {...frame}
        sub={season && t.nextSeason(season.name)}
        period={{ left: timeToOpen(opens, now), opens }}
        record={<RecordNote>{t.closed}</RecordNote>}
      >
        {season && (
          <ChallengeRow label={t.openFrom}>
            <Tip
              content={t.period(formatDateTime(season.begin), formatDateTime(season.end))}
              className="tabular"
            >
              {t.period(serverMonthDay(season.begin, zone), serverMonthDay(season.end, zone))}
            </Tip>
          </ChallengeRow>
        )}
        {enemies}
      </ChallengeFrame>
    )
  }
  const period = { left: timeLeft(end, now), start: begin, end }
  if (!record) {
    // A snapshot from before the season opened cannot tell whether it was played.
    const early = begin !== undefined && takenAt < begin
    const note = !account.endgame
      ? text.snapshot.notRead
      : !records
        ? t.stygianMissing
        : early
          ? text.snapshot.notRead
          : t.notStarted
    return (
      <ChallengeFrame
        {...frame}
        sub={season?.name}
        period={period}
        record={<RecordNote>{note}</RecordNote>}
      >
        {enemies}
      </ChallengeFrame>
    )
  }
  const { done, total, totalTime } = stygianSummary(record)
  return (
    <ChallengeFrame
      {...frame}
      sub={season?.name}
      period={period}
      done={cleared}
      record={
        <>
          <RecordValue className="whitespace-nowrap">
            {t.stygianDifficulty(record.difficulty)}
          </RecordValue>
          {totalTime !== undefined && (
            <span className="whitespace-nowrap text-[12px]">
              <span className="text-muted">{t.totalTime}</span>{" "}
              <b className="tabular font-semibold">{fightTime(totalTime)}</b>
            </span>
          )}
          {done < total && (
            <span className="whitespace-nowrap text-[12px] text-muted">
              {t.stygianNote(done, total)}
            </span>
          )}
        </>
      }
    >
      {record.fights.map((fight, i) => {
        const enemy = season?.enemies[i]
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: a fight's place is its identity
          <ChallengeRow key={i}>
            {enemy && <EnemyIcon enemy={enemy} />}
            <Faces keys={fight.team} />
            <b className="tabular ml-auto flex-none font-semibold">
              {fight.done ? fightTime(fight.time) : t.notCleared}
            </b>
          </ChallengeRow>
        )
      })}
    </ChallengeFrame>
  )
}

/** An enemy of a season not played yet, by name. */
function EnemyRow({ enemy }: { enemy: StygianEnemy }) {
  return (
    <ChallengeRow>
      <EnemyIcon enemy={enemy} />
      <Tip whenCut content={enemy.name} className="min-w-0 truncate">
        {enemy.name}
      </Tip>
    </ChallengeRow>
  )
}
