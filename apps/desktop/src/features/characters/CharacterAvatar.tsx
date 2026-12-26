// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import { ElementIcon } from "@/components/ElementIcon"
import { GameIcon } from "@/components/GameIcon"
import { iconTone } from "@/components/RarityChip"
import { characterData } from "@/domain/names"
import { cn } from "@/lib/cn"
import { ELEMENT_TINT } from "./elementStyles"

/**
 * Box, corner and element badge sizes: list cards, the detail page's column, its header.
 * Badge and icon differ by an even number of pixels, so the icon lies on whole pixels in the middle.
 */
const SIZES = {
  card: {
    box: "size-[60px] rounded-[10px] text-[20px]",
    badge: "-right-[7px] -bottom-[7px] size-6",
    icon: "size-5",
  },
  rail: {
    box: "size-[54px] rounded-[12px] text-[16px]",
    badge: "-right-1 -bottom-1 size-[18px]",
    icon: "size-3",
  },
  hero: { box: "size-24 rounded-[16px] text-[32px]", badge: "size-8", icon: "size-[18px]" },
} as const

type Props = { characterKey: string; size: keyof typeof SIZES; className?: string }

/**
 * A character's icon with the element in the bottom right corner, on the element's tint; on a list
 * card, which has the element's color itself, on the rarity's color.
 */
export function CharacterAvatar({ characterKey, size, className }: Props) {
  const data = characterData(characterKey)
  const sizes = SIZES[size]
  return (
    <span className={cn("relative flex-none", className)}>
      <GameIcon
        icon={data.icon}
        label={data.name}
        className={cn(
          sizes.box,
          size === "card"
            ? iconTone(data.rarity)
            : [
                "border",
                data.element ? ELEMENT_TINT[data.element] : "border-border bg-surface-secondary",
              ],
        )}
      />
      {data.element && (
        <span
          className={cn(
            "absolute flex items-center justify-center rounded-full bg-overlay",
            sizes.badge,
          )}
        >
          <ElementIcon element={data.element} className={cn("text-[10px]", sizes.icon)} />
        </span>
      )}
    </span>
  )
}
