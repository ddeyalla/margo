"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { ArrowLeft, BookOpen, BookOpenText, FileText, Ellipsis, Focus, Presentation, Volume2, type LucideIcon, Moon, PanelRight, Search, Sun, SunMoon, TableOfContents } from "lucide-react";
import { ProviderPicker } from "@/components/chat/ProviderPicker";
import { SEARCH_SHORTCUT } from "@/components/search/shortcut";
import { IconButton, Segmented } from "@/components/ui";
import type { AppSettings, BookFormat, ProviderId, ProviderInfo, ReadingFont, ReadingMode, ReadingTheme } from "@/lib/shared/types";
import { useChapter, type PlaceStore } from "./place";
import { FocusButton } from "./FocusSession";
import { ReadingSettings } from "./ReadingSettings";
import { SettingsNotice } from "./settingsNotice";
import type { BookSettings, ChooseSetting } from "./useBookSettings";

export const TOC_SHORTCUT = "⌘⇧L";
export const SPOTLIGHT_SHORTCUT = "⌘⇧F";
export const READ_ALOUD_SHORTCUT = "⌘⇧S";

const MODES: { value: ReadingMode; label: string }[] = [
  { value: "scroll", label: "Scroll" },
  { value: "pages", label: "Pages" },
];

/* A PDF keeps its own page colours; "dark" here is the switch that darkens white pages. */
const PDF_THEMES: { value: ReadingTheme; label: string; icon: ReactNode }[] = [
  { value: "auto", label: "Show white pages dark when the app is dark", icon: <SunMoon /> },
  { value: "dark", label: "Show white pages dark", icon: <Moon /> },
  { value: "light", label: "Show pages in their own colours", icon: <Sun /> },
];

/** The bar above the book. The spotlight clears it away. */
export function BookHeader({
  appearance,
  title,
  spot,
  format,
  failed,
  settings,
  choose,
  onToggleChapters,
  onPreviewFont,
  onFont,
  providers,
  provider,
  onProvider,
  models,
  onModel,
  spotlight,
  onSpotlight,
  readingAloud,
  onReadAloud,
  focusing,
  onFocus,
  boardOpen,
  onBoard,
  panelId,
  panelOpen,
  onTogglePanel,
  onSearch,
}: {
  title: string;
  spot: PlaceStore;
  format: BookFormat;
  /** The book could not be opened, so the controls that need a page are off. */
  failed: boolean;
  appearance: import("./useAppearance").Appearance;
  settings: BookSettings;
  choose: ChooseSetting;
  onToggleChapters(): void;
  onPreviewFont(font: ReadingFont | undefined): void;
  onFont(font: ReadingFont): void;
  providers: ProviderInfo[] | null;
  provider: ProviderId | null;
  onProvider(id: ProviderId): void;
  models: AppSettings["models"];
  onModel(id: ProviderId, model: string | null): void;
  spotlight: boolean;
  onSpotlight(): void;
  /** Read-along's controls are open. */
  readingAloud: boolean;
  onReadAloud(): void;
  /** A focus session is on: the header clears away, as for the spotlight. */
  focusing: boolean;
  onFocus(minutes: number): void;
  /** The whiteboards are open beside the book. */
  boardOpen: boolean;
  /** Opens or closes the whiteboards. */
  onBoard(): void;
  panelId: string;
  panelOpen: boolean;
  onTogglePanel(): void;
  onSearch(): void;
}) {
  const [open, setOpen] = useState(false);
  const tool = (Icon: LucideIcon, label: string, action: () => void) => (
    <button className="flex items-center gap-2.5 rounded-sm px-2 py-2.5 text-left text-body text-paper hover:bg-tint disabled:opacity-50"
      disabled={failed} onClick={() => { setOpen(false); action(); }}>
      <Icon aria-hidden className="size-4 text-fog" />{label}
    </button>
  );
  const tocOpen = settings.chaptersOpen;
  return (
    <header className={clsx("h-12 shrink-0 items-center gap-1.5 px-2.5", spotlight || focusing ? "hidden" : "flex")}>
      <Link
        href="/"
        aria-label="Back to library"
        title="Back to library"
        className="press flex size-7 shrink-0 items-center justify-center rounded-sm text-dim transition-colors duration-[var(--duration-fast)] hover:bg-tint hover:text-paper"
      >
        <ArrowLeft className="size-4" />
      </Link>
      <IconButton
        label={tocOpen ? `Hide chapters (${TOC_SHORTCUT})` : `Show chapters (${TOC_SHORTCUT})`}
        active={tocOpen}
        disabled={failed}
        onClick={onToggleChapters}
        data-toc-toggle
      >
        <TableOfContents />
      </IconButton>
      <div className="ml-1 flex min-w-0 flex-1 items-center gap-2.5">
        <h1 className="flex h-7 min-w-0 max-w-[min(440px,100%)] shrink-0 items-center gap-2 rounded-full bg-panel-raised px-3 text-body font-semibold text-paper shadow-chip">
          <BookOpen aria-hidden className="size-3.5 shrink-0 text-dim" />
          <span className="truncate">{title}</span>
        </h1>
        <ChapterLabel spot={spot} />
      </div>
      <IconButton label={`Search the library (${SEARCH_SHORTCUT})`} onClick={onSearch}>
        <Search />
      </IconButton>
      <ReadingSettings
          appearance={appearance}
          format={format}
          theme={appearance.profile.theme}
          onTheme={(theme) => appearance.update({ theme })}
          boldStarts={settings.boldStarts}
          onBoldStarts={(on) => choose("boldStarts", on)}
          font={appearance.profile.font}
          onPreviewFont={onPreviewFont}
          onFont={onFont}
        />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger aria-label="Reading tools" title="Reading tools" className="flex size-7 shrink-0 items-center justify-center rounded-sm text-fog hover:bg-tint data-[open]:bg-panel-raised data-[open]:text-paper">
          <Ellipsis className="size-4" />
        </PopoverTrigger>
        <PopoverContent side="bottom" align="end" sideOffset={6} collisionPadding={12} aria-label="Reading tools" initialFocus="content"
          className="pop z-[60] flex max-h-[80dvh] w-[328px] max-w-[calc(100vw-24px)] flex-col overflow-y-auto overscroll-contain rounded-lg bg-panel-raised p-2 text-body text-paper shadow-float outline-none [&>*]:shrink-0">
          {format !== "md" && (
            <div className="flex items-center gap-2.5 px-2 py-2">
              <BookOpenText aria-hidden className="size-4 text-fog" />
              <span className="flex-1">Reading mode</span>
              <Segmented label="Reading mode" options={MODES} value={settings.readingMode} onChange={(mode) => choose("readingMode", mode)} />
            </div>
          )}
          {format === "pdf" && (
            <div className="flex items-center gap-2.5 px-2 py-2 [&>div>button]:w-9">
              <FileText aria-hidden className="size-4 text-fog" />
              <span className="flex-1">PDF paper</span>
              <Segmented label="PDF paper" options={PDF_THEMES} value={settings.pdfPage} onChange={(theme) => choose("pdfPage", theme)} />
            </div>
          )}
          {format !== "md" && <div className="mx-2 my-1 border-t border-line" />}
          {format === "epub" && tool(Focus, "Spotlight", onSpotlight)}
          {format === "epub" && tool(Volume2, readingAloud ? "Stop reading aloud" : "Read aloud", onReadAloud)}
          {tool(Presentation, boardOpen ? "Close whiteboards" : "Whiteboards", onBoard)}
          <FocusButton disabled={failed} onStart={(minutes) => { setOpen(false); onFocus(minutes); }} />
          <div className="mx-2 mt-2 flex flex-col gap-1.5 border-t border-line pt-3 pb-1">
            <span className="text-label font-medium text-fog">Tutor model</span>
            <ProviderPicker providers={providers} current={provider} onSelect={onProvider} models={models} onModel={onModel} />
          </div>
        </PopoverContent>
      </Popover>
      <IconButton
        label={panelOpen ? "Hide the tutor panel (⌘\\)" : "Show the tutor panel (⌘\\)"}
        active={panelOpen}
        aria-controls={panelId}
        onClick={onTogglePanel}
      >
        <PanelRight />
      </IconButton>
      <SettingsNotice />
    </header>
  );
}

/** The chapter being read, beside the title. Subscribes on its own, so only a new chapter re-renders it. */
function ChapterLabel({ spot }: { spot: PlaceStore }) {
  const chapter = useChapter(spot);
  return chapter ? <span className="truncate text-label text-dim">{chapter.label}</span> : null;
}
