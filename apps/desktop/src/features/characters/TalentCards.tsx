// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import type { ReactNode } from "react"
import { Bar } from "@/components/Bar"
import { GameIcon } from "@/components/GameIcon"
import { HoverPreview } from "@/components/HoverPreview"
import { Tag } from "@/components/Tag"
import { MAX_TALENT, type TalentKey, talentBoosts, talentLevels } from "@/domain/builds"
import type { Character } from "@/domain/good"
import { characterData, characterProfile, characterTalents, constellations } from "@/domain/names"
import { lang, text } from "@/i18n"
import { cn } from "@/lib/cn"
import { DetailCard } from "./DetailCard"
import { ELEMENT_TEXT, ELEMENT_TINT } from "./elementStyles"
import { RevealOnHover } from "./RevealOnHover"

const t = text.characterDetail
export const CONSTELLATIONS = [1, 2, 3, 4, 5, 6]
export const TALENTS: readonly TalentKey[] = ["auto", "skill", "burst"]
/**
 * The game's constellation and talent icons are white; the light theme inverts them. The
 * placeholder is hidden under an icon, or it shows through a faded one.
 */
export const GLYPH =
  "flex-none rounded-full border border-border text-[12px] [&[data-image]>span]:invisible [.light_&]:[&_img]:invert"
const FADED = "[&_img]:opacity-40"
/** Half the size of a cell's icon, which the line between two cells keeps clear of. */
const CELL = "[--r:18px] min-[1200px]:[--r:20px]"
/** Six in a row leave too little width for the words of the English names. */
const IN_A_ROW = lang !== "en"
/** Under an icon in a row or grid of them; long names, some whole lines of verse, take two lines. */
const CELL_NAME = "line-clamp-2 text-balance break-words text-center text-[11px] leading-[1.35]"

type CellProps = {
  icon?: string
  name: string
  /** Read out after the name. */
  note?: string
  /** Shown until there is an icon, in place of the name's first character. */
  placeholder?: string
  /** The icon's colors; faded without. */
  lit?: string
  preview?: ReactNode
  /** Over the icon's lower edge. */
  badge?: ReactNode
  /** The color of a line to the next cell's icon, while the cells are in one row. */
  line?: string
}

/** A constellation or passive talent: a round icon over its name, with its effect on hover. */
function Cell({ icon, name, note, placeholder, lit, preview, badge, line }: CellProps) {
  return (
    <HoverPreview
      preview={preview}
      previewClassName={CELL_PREVIEW}
      className={cn(
        "relative min-w-0 flex-col items-center gap-[9px] px-0.5 py-1",
        CELL,
        !preview && "cursor-default",
      )}
    >
      {line && (
        <span
          aria-hidden
          className={cn(
            "absolute top-[calc(var(--r)+3px)] left-[calc(50%+var(--r))] hidden h-0.5 w-[calc(100%-2*var(--r))] min-[1000px]:block",
            line,
          )}
        />
      )}
      {/* Hidden: the name under it says the same. */}
      <span aria-hidden className="relative flex">
        <GameIcon
          icon={icon}
          label={name}
          placeholder={placeholder}
          className={cn(GLYPH, "size-[calc(2*var(--r))] [&_img]:p-[5px]", lit ?? FADED)}
        />
        {badge}
      </span>
      <span className={cn(CELL_NAME, "w-full", lit === undefined && "text-muted")}>
        {name}
        {note && <span className="sr-only">{note}</span>}
      </span>
    </HoverPreview>
  )
}

/**
 * Six icons with their names, joined in a row where the names fit, the activated ones in the
 * character's element; the two that raise a talent carry its icon.
 */
export function ConstellationCard({ character }: { character: Character }) {
  const element = characterData(character.key).element
  const list = constellations(character.key)
  const profile = characterProfile(character.key)
  const { talents } = characterTalents(character.key)
  const [third, fifth] = talentBoosts(character.key)
  const active = element
    ? // The border takes the element's full color through currentColor.
      cn(ELEMENT_TINT[element], ELEMENT_TEXT[element], "border-current")
    : "border-accent bg-(--accent-soft)"
  return (
    <DetailCard
      title={t.constellations}
      lead={
        profile?.constellation && (
          <RevealOnHover
            shown={profile.constellation}
            revealed={profile.constellationRevealed}
            className="min-w-0 flex-1 truncate"
          />
        )
      }
      aside={<span className="tabular">{t.activated(character.constellation)}</span>}
    >
      <div className={cn("grid grid-cols-3 gap-y-1.5", IN_A_ROW && "min-[1000px]:grid-cols-6")}>
        {CONSTELLATIONS.map(n => {
          const on = n <= character.constellation
          const item = list[n - 1]
          const raised = n === 3 ? third : n === 5 ? fifth : undefined
          return (
            <Cell
              key={n}
              icon={item?.icon}
              name={item?.name ?? t.constellationLevel(n)}
              note={raised && t.raises(text.game.talents[raised])}
              placeholder={String(n)}
              lit={on ? active : undefined}
              preview={item && <ConstellationPreview character={character} n={n} />}
              badge={
                raised &&
                talents && (
                  <span
                    className={cn(
                      "-bottom-[7px] -translate-x-1/2 absolute left-1/2 flex h-3.5 items-center gap-px rounded-full bg-overlay pr-[5px] pl-[3px] font-semibold text-[10px] ring-1 ring-border",
                      on ? "text-(--accent-text)" : "text-muted",
                    )}
                  >
                    <GameIcon
                      icon={talents[raised].icon}
                      label={talents[raised].name}
                      className="size-[11px] opacity-70 [&[data-image]>span]:invisible [.light_&]:[&_img]:invert"
                    />
                    {t.raise}
                  </span>
                )
              }
              line={
                IN_A_ROW && n < CONSTELLATIONS.length
                  ? n < character.constellation
                    ? cn(element ? ELEMENT_TEXT[element] : "text-accent", "bg-current")
                    : "bg-surface-secondary"
                  : undefined
              }
            />
          )
        })}
      </div>
    </DetailCard>
  )
}

/** A constellation's or a talent's name, a note on it and its description, for a hover preview. */
function Description({ name, note, text }: { name: string; note: string; text: string }) {
  return (
    <>
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-semibold text-[13px]">{name}</span>
        <span className="flex-none text-[11px] text-muted">{note}</span>
      </span>
      {/* The game's text has line breaks. */}
      <span className="whitespace-pre-line">{text}</span>
    </>
  )
}

/** The bubbles of the previews below, by how long the game's texts are. */
export const TALENT_PREVIEW = "w-[440px] gap-1.5"
export const CELL_PREVIEW = "w-[340px] gap-1.5"

/** One of the three talents: its name, what it is and its level, and what it does. */
export function TalentPreview({ character, talent }: { character: Character; talent: TalentKey }) {
  const info = characterTalents(character.key).talents?.[talent]
  const { total, boosted } = talentLevels(character)[talent]
  if (!info) return null
  const note = [text.game.talents[talent], t.talentLevel(total), boosted && t.boosted]
  return <Description name={info.name} note={note.filter(Boolean).join(" · ")} text={info.text} />
}

/** The `n`th constellation: its name, whether it is activated, and what it does. */
export function ConstellationPreview({ character, n }: { character: Character; n: number }) {
  const item = constellations(character.key)[n - 1]
  if (!item) return null
  const state = n <= character.constellation ? t.constellationActive : t.constellationInactive
  return (
    <Description name={item.name} note={`${t.constellationLevel(n)} · ${state}`} text={item.text} />
  )
}

/**
 * The three talents with their names, the constellation bonus in the level and the base level as
 * a bar; then the passive talents, those the character has not ascended far enough for faded.
 * Resting the pointer on any shows its description.
 */
export function TalentsCard({ character }: { character: Character }) {
  const { passives } = characterTalents(character.key)
  return (
    <DetailCard title={t.talents}>
      {TALENTS.map(talent => (
        <TalentRow key={talent} character={character} talent={talent} />
      ))}
      {passives.length > 0 && (
        <>
          <h3 className="mt-2.5 mb-1.5 text-[12px] text-muted">{t.passives}</h3>
          <div className="grid grid-cols-3 gap-y-1.5">
            {passives.map(passive => {
              const unlocked = character.ascension >= passive.ascension
              const unlock = passive.ascension > 0 ? t.unlockAt(passive.ascension) : t.unlockDefault
              return (
                <Cell
                  key={passive.name}
                  icon={passive.icon}
                  name={passive.name}
                  lit={unlocked ? "" : undefined}
                  preview={
                    <Description
                      name={passive.name}
                      note={unlocked ? unlock : `${t.passiveLocked} · ${unlock}`}
                      text={passive.text}
                    />
                  }
                />
              )
            })}
          </div>
        </>
      )}
    </DetailCard>
  )
}

function TalentRow({ character, talent }: { character: Character; talent: TalentKey }) {
  const { base, total, boosted } = talentLevels(character)[talent]
  const maxed = base >= MAX_TALENT
  const info = characterTalents(character.key).talents?.[talent]
  const label = text.game.talents[talent]
  return (
    <HoverPreview
      preview={info && <TalentPreview character={character} talent={talent} />}
      previewClassName={TALENT_PREVIEW}
      className={cn("min-h-[46px] items-center gap-3", !info && "cursor-default")}
    >
      {info && (
        <span aria-hidden className="contents">
          <GameIcon
            icon={info.icon}
            label={info.name}
            className={cn(GLYPH, "size-[34px] [&_img]:p-1")}
          />
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex items-center gap-2 text-[13px]">
          <span className="min-w-0 flex-1 truncate">
            {label}
            {info && <span className="text-muted">{t.talentName(info.name)}</span>}
          </span>
          {maxed && <Tag tone="gold">{t.maxed}</Tag>}
          <span
            className={cn(
              "tabular min-w-10 text-right font-semibold",
              boosted && "text-(--accent-text)",
            )}
          >
            {t.talentLevel(total)}
          </span>
        </span>
        <Bar value={base / MAX_TALENT} tone={maxed ? "gold" : "accent"} faint className="h-1" />
      </span>
    </HoverPreview>
  )
}
