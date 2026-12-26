// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { Bar } from "@/components/Bar"
import { Tag } from "@/components/Tag"
import { Tip } from "@/components/Tip"
import { MAX_FRIENDSHIP } from "@/domain/friendship"
import { text } from "@/i18n"
import { DetailCard } from "./DetailCard"
import { FriendshipIcon } from "./FriendshipHeart"
import { type Friendship, friendshipLines, friendshipTip } from "./friendship"

const t = text.characterDetail

/** The friendship level, and below 10 how far into it, the EXP left and the days to 10. */
export function FriendshipCard({ friendship }: { friendship: Friendship }) {
  const { level, progress } = friendship
  return (
    <DetailCard title={t.friendship} className="gap-1">
      <div className="flex items-center gap-2">
        <FriendshipIcon friendship={friendship} className="size-5" />
        <span className="tabular font-semibold text-[20px] leading-none">{level}</span>
        {level >= MAX_FRIENDSHIP && <Tag tone="gold">{t.friendshipMax}</Tag>}
        {progress && (
          <Tip content={friendshipTip(friendship)} className="min-w-0 flex-1 py-1">
            <Bar value={progress.percent / 100} className="h-1" />
          </Tip>
        )}
      </div>
      {friendshipLines(friendship).map(line => (
        <p key={line} className="tabular text-[12px] text-muted">
          {line}
        </p>
      ))}
    </DetailCard>
  )
}
