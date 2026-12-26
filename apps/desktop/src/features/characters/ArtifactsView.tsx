// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { EmptyLine } from "@/components/EmptyState"
import type { ArtifactMarks } from "@/domain/artifactMark"
import type { Artifact, SlotKey } from "@/domain/good"
import { text } from "@/i18n"
import { cn } from "@/lib/cn"
import { bySlot } from "./artifacts"
import { DetailCard } from "./DetailCard"
import { PieceCard } from "./PieceCard"
import { RollsCard } from "./RollsCard"
import { rollRows, sumRolls } from "./rolls"
import { TotalCard } from "./TotalCard"

type Props = {
  characterKey: string
  artifacts: Artifact[]
  marks: ArtifactMarks | undefined
  /** The slots whose piece the optimizer would change, and how much more each change does. */
  swaps: ReadonlyMap<SlotKey, string | undefined>
}

/** The artifacts tab: the pieces and their score, beside the rolls counted by stat. */
export function ArtifactsView({ characterKey, artifacts, marks, swaps }: Props) {
  const pieces = bySlot(artifacts)
  if (pieces.length === 0) {
    return (
      <DetailCard title={text.characterDetail.artifacts}>
        <EmptyLine className="p-0">{text.characters.noArtifacts}</EmptyLine>
      </DetailCard>
    )
  }
  return (
    <div
      className={cn(
        "grid gap-2.5 min-[1200px]:min-h-(--pane)",
        marks && "min-[1000px]:grid-cols-[minmax(0,1fr)_clamp(272px,34%,320px)]",
      )}
    >
      <div className="grid grid-cols-2 gap-2.5">
        {pieces.map(piece => (
          <PieceCard
            key={piece.slotKey}
            artifact={piece}
            equipped={pieces.filter(p => p.setKey === piece.setKey).length}
            mark={marks?.pieces.find(mark => mark.slotKey === piece.slotKey)}
            rolls={marks && sumRolls(rollRows(characterKey, marks, [piece]))}
            canSwap={swaps.has(piece.slotKey)}
            by={swaps.get(piece.slotKey)}
          />
        ))}
        {marks && <TotalCard characterKey={characterKey} pieces={pieces} marks={marks} />}
      </div>
      {marks && <RollsCard rows={rollRows(characterKey, marks, pieces)} />}
    </div>
  )
}
