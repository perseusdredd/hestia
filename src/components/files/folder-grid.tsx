"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";

import GlassFolder, { hashString, type ArtPreset } from "@/components/ui/glass-folder-cards";

import { ItemActions, type ActionItem } from "./item-actions";
import type { FolderNode } from "./folder-options";

export type FolderCard = {
  id: string;
  name: string;
  itemCount: number;
  internal: boolean;
  parentId: string | null;
  href: string;
  canModify: boolean;
};

const ARTS: ArtPreset[] = ["aurora", "ember", "dusk", "glacier", "verdant"];
/** The card is drawn at 340 px; this is what a grid cell shows. */
const CARD_WIDTH = 260;
/** Let the lean-forward animation play before the page changes. */
const NAVIGATE_DELAY_MS = 380;

/** Folders as glass cards. Opening a card (click, Enter, Space) goes into the folder. */
export function FolderGrid({
  slug,
  folders,
  tree,
  canSetInternal,
}: {
  slug: string;
  folders: FolderCard[];
  tree: FolderNode[];
  canSetInternal: boolean;
}) {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ul
      className="grid list-none gap-x-5 gap-y-2 p-0 pt-2 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]"
      aria-label="Klasörler"
    >
      {folders.map((f) => {
        const item: ActionItem = {
          kind: "folder",
          id: f.id,
          name: f.name,
          locationId: f.parentId,
          internal: f.internal,
        };
        const hash = hashString(f.id);
        const meta = [f.itemCount === 0 ? "boş" : `${f.itemCount} öğe`, f.internal ? "Ekip içi" : null]
          .filter(Boolean)
          .join(" · ");
        return (
          <li key={f.id} className="relative flex justify-center">
            <GlassFolder
              label={f.name}
              meta={meta}
              art={ARTS[hash % ARTS.length]}
              seed={hash % 997}
              tone={resolvedTheme === "dark" ? "dark" : "light"}
              files={[]}
              action="none"
              width={CARD_WIDTH}
              onOpenChange={(open) => {
                if (!open) return;
                window.clearTimeout(timer.current);
                timer.current = window.setTimeout(() => router.push(f.href), NAVIGATE_DELAY_MS);
              }}
            />
            {f.canModify ? (
              <div className="absolute top-[22px] right-1.5 z-20 rounded-md bg-card/80 backdrop-blur">
                <ItemActions slug={slug} item={item} canModify canSetInternal={canSetInternal} folders={tree} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
