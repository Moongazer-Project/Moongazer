// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

import {
  Armchair,
  BookOpenCheck,
  ChevronRight,
  Disc3,
  Feather,
  Fish,
  GalleryHorizontalEnd,
  Layers,
  Library,
  type LucideIcon,
  PawPrint,
  ScrollText,
  Shirt,
  Trophy,
  Utensils,
} from "lucide-react"
import { type CSSProperties, type ReactNode, useMemo } from "react"
import { Bar } from "@/components/Bar"
import { CardHeader } from "@/components/CardHeader"
import { LinkButton } from "@/components/LinkButton"
import { Panel } from "@/components/Panel"
import { RollingNumber } from "@/components/RollingNumber"
import { Tip } from "@/components/Tip"
import type { Account } from "@/domain/account"
import { PARTS } from "@/features/collection/parts"
import { text } from "@/i18n"
import { cn } from "@/lib/cn"
import { formatNumber } from "@/lib/format"
import { navigate } from "@/lib/route"
import { useCookingListStore } from "@/stores/cookingListStore"
import { useRealmListStore } from "@/stores/realmListStore"
import { collectionProgress, PART_KEYS, type PartKey, type Progress } from "./collections"

const t = text.collections

/** Each part's icon, color and name; the name is its page's title. */
const LOOKS: Record<PartKey, { icon: LucideIcon; hue: string; title: string }> = {
  achievements: { icon: Trophy, hue: "var(--gold-fg)", title: text.achievementPage.title },
  furnishings: { icon: Armchair, hue: "var(--el-anemo)", title: text.collection.furnishing.title },
  anecdotes: { icon: ScrollText, hue: "var(--el-electro)", title: text.anecdotePage.title },
  quests: { icon: BookOpenCheck, hue: "var(--el-hydro)", title: text.questPage.title },
  arcana: { icon: GalleryHorizontalEnd, hue: "var(--purple-fg)", title: text.arcanaPage.title },
  spincrystals: { icon: Disc3, hue: "var(--el-cryo)", title: text.spincrystalPage.title },
  cooking: { icon: Utensils, hue: "var(--el-pyro)", title: text.cookingPage.title },
  fishing: { icon: Fish, hue: "var(--el-dendro)", title: text.fishingPage.title },
}

const TILE =
  "glass-inset grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1.5 rounded-[12px] bg-surface-secondary px-3 py-2 text-left"

/**
 * The collection, a tile each: the parts with a page show how far the account is and open that
 * page; outfits, gliders, cards and living beings are counts only. Four tiles a row, six from
 * three columns.
 */
export function CollectionGrid({ account }: { account: Account }) {
  const recipesShown = useCookingListStore(s => s.shown)
  const furnishingTab = useRealmListStore(s => s.tab)
  const { parts, primogemsLeft, sealsFull } = useMemo(
    () => collectionProgress(account, recipesShown),
    [account, recipesShown],
  )
  const c = account.collections
  const notes: Partial<Record<PartKey, ReactNode>> = {
    achievements:
      primogemsLeft === undefined ? undefined : text.collection.achievementsLeft(primogemsLeft),
    anecdotes: sealsFull ? <span className="text-(--gold-fg)">{t.sealsFull}</span> : undefined,
  }
  // The furnishings open on the tab last used.
  const routes: Record<PartKey, string> = {
    ...PARTS,
    furnishings: furnishingTab === "codex" ? PARTS.furnishingCodex : PARTS.furnishings,
  }
  return (
    <Panel aria-label={t.title} className="gap-2">
      <CardHeader title={t.title} icon={Library}>
        <LinkButton label={t.title} onPress={() => navigate("collection")} />
      </CardHeader>
      <div className="grid grid-cols-4 gap-2 @[1280px]/overview:grid-cols-6">
        {PART_KEYS.map(key => (
          <PartTile
            key={key}
            look={LOOKS[key]}
            progress={parts[key]}
            note={notes[key]}
            onPress={() => navigate("collection", routes[key])}
          />
        ))}
        <CountTile icon={Shirt} label={t.outfits} value={c?.outfits} />
        <CountTile icon={Feather} label={t.gliders} value={c?.gliders} />
        <CountTile icon={Layers} label={t.tcgCards} value={c?.tcgCards} />
        <CountTile icon={PawPrint} label={t.livingBeings} value={c?.livingBeings} />
      </div>
    </Panel>
  )
}

type PartProps = {
  look: (typeof LOOKS)[PartKey]
  progress: Progress | undefined
  /** In the place of the percentage. */
  note: ReactNode
  onPress: () => void
}

function PartTile({ look, progress, note, onPress }: PartProps) {
  const shown = note ?? (progress && text.collection.percent(progress.done, progress.total))
  return (
    <button
      type="button"
      onClick={onPress}
      style={{ "--hue": look.hue } as CSSProperties}
      className={cn(
        TILE,
        "cursor-pointer transition-colors duration-200 ease-[ease] hover:bg-[color-mix(in_oklab,var(--surface-secondary),var(--foreground)_6%)] focus-visible:outline-2 focus-visible:outline-(--focus) focus-visible:outline-offset-2 motion-reduce:transition-none",
      )}
    >
      <TileIcon icon={look.icon} />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="flex items-center gap-0.5 text-[12px] text-muted">
          <Tip whenCut content={look.title} className="truncate">
            {look.title}
          </Tip>
          <ChevronRight aria-hidden size={12} className="ml-auto flex-none" />
        </span>
        {progress ? (
          <span className="tabular whitespace-nowrap font-semibold text-[16px]">
            <RollingNumber value={progress.done} />
            <span className="ml-1 font-normal text-[11px] text-muted">
              / {formatNumber(progress.total)}
            </span>
          </span>
        ) : (
          <span className="text-[13px] text-muted leading-6">{text.snapshot.notRead}</span>
        )}
      </span>
      {progress && (
        <span className="col-span-full flex min-h-3.5 items-center gap-2 whitespace-nowrap text-[11px] text-muted">
          <Bar
            value={progress.total > 0 ? progress.done / progress.total : 0}
            color="var(--hue)"
            className="h-1 min-w-4 flex-1"
          />
          <Tip whenCut content={shown} className="tabular min-w-0 truncate">
            {shown}
          </Tip>
        </span>
      )}
    </button>
  )
}

type CountProps = { icon: LucideIcon; label: string; value: number | undefined }

function CountTile({ icon, label, value }: CountProps) {
  return (
    <div style={{ "--hue": "var(--muted)" } as CSSProperties} className={TILE}>
      <TileIcon icon={icon} />
      <span className="flex min-w-0 flex-col leading-tight">
        <Tip whenCut content={label} className="truncate text-[12px] text-muted">
          {label}
        </Tip>
        {value === undefined ? (
          <span className="text-[13px] text-muted leading-6">{text.snapshot.notRead}</span>
        ) : (
          <span className="tabular font-semibold text-[16px]">
            <RollingNumber value={value} />
          </span>
        )}
      </span>
    </div>
  )
}

function TileIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span
      aria-hidden
      className="grid size-8 place-items-center rounded-[8px] bg-[color-mix(in_oklab,var(--hue)_22%,transparent)] text-(--hue)"
    >
      <Icon size={18} />
    </span>
  )
}
