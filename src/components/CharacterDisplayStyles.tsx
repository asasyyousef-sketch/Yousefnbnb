import React, { useState, useEffect } from "react";
import {
  Check,
  X,
  Mic,
  MoreVertical,
  LayoutGrid,
  Eye,
  EyeOff,
  Trash2,
  Loader2,
  Smile
} from "lucide-react";
import { MediaCharacter, SubtitleCue } from "../types";

export type CharacterDisplayStyleId = "style_1" | "style_7";

export interface CharacterDisplayStyleMeta {
  id: CharacterDisplayStyleId;
  num: number;
  title: string;
  subtitle: string;
}

export const CHARACTER_DISPLAY_STYLES: CharacterDisplayStyleMeta[] = [
  {
    id: "style_1",
    num: 1,
    title: "الصورة الجانبية الكبيرة",
    subtitle: "بورتريه كبير على الجانب مع الاسم فوق النص"
  },
  {
    id: "style_7",
    num: 2,
    title: "تجميع المتحدث المتتالي",
    subtitle: "يُبرز وحدة المتحدث عند التبديل بخط اتصال عمودي"
  }
];

export type EmojiDisplayStyleId =
  | "emoji_1"
  | "emoji_2"
  | "emoji_3"
  | "emoji_4"
  | "emoji_5"
  | "emoji_6"
  | "emoji_7"
  | "emoji_8"
  | "emoji_9"
  | "emoji_10";

export interface EmojiDisplayStyleMeta {
  id: EmojiDisplayStyleId;
  num: number;
  title: string;
  subtitle: string;
}

export const EMOJI_DISPLAY_STYLES: EmojiDisplayStyleMeta[] = [
  {
    id: "emoji_1",
    num: 1,
    title: "كبسولة أفقية (صورة ← إيموجي)",
    subtitle: "إطار بيضاوي واحد يضم الصورة يميناً والإيموجي يساراً"
  },
  {
    id: "emoji_2",
    num: 2,
    title: "كبسولة عمودية (صورة ↓ إيموجي)",
    subtitle: "عمود بيضاوي واحد: الصورة بالأعلى والإيموجي مدمج تحتها"
  },
  {
    id: "emoji_3",
    num: 3,
    title: "بطاقة ثنائية مقسومة أفقياً",
    subtitle: "مربع منحني مقسوم بنصفين متصلين مع فاصل رفيع"
  },
  {
    id: "emoji_4",
    num: 4,
    title: "بطاقة التاج العلوي",
    subtitle: "وحدة عمودية موحدة: شريط الإيموجي بالأعلى وفوق الصورة"
  },
  {
    id: "emoji_5",
    num: 5,
    title: "قاعدة التمثال السفلية",
    subtitle: "صورة بارزة تلتصق بها قاعدة سفلية مدمجة للإيموجي"
  },
  {
    id: "emoji_6",
    num: 6,
    title: "جناح المشاعر العكسي (إيموجي ← صورة)",
    subtitle: "كبسولة موحدة تبدأ بالإيموجي يميناً ثم الصورة يساراً"
  },
  {
    id: "emoji_7",
    num: 7,
    title: "الجناح الجانبي الملتصق",
    subtitle: "صورة ناعمة متصلة بلسان جانبي موحد للمشاعر"
  },
  {
    id: "emoji_8",
    num: 8,
    title: "شريط التوأم المتساوي",
    subtitle: "الصورة والإيموجي بنفس الارتفاع تماماً داخل حلقة خارجية واحدة"
  },
  {
    id: "emoji_9",
    num: 9,
    title: "عمود علوي + اسم مدمج",
    subtitle: "لوح رأسي أنيق يجمع الصورة ثم شريط الإيموجي بإطار زجاجي"
  },
  {
    id: "emoji_10",
    num: 10,
    title: "صينية المستطيل العريض",
    subtitle: "مستطيل منحني ناعم يجمع مربع الصورة ومربع الإيموجي ككتلة واحدة"
  }
];

const TEMP_STYLE_STORAGE_KEY = "media_player_char_display_style_temp";
export const DEFAULT_CHARACTER_DISPLAY_STYLE: CharacterDisplayStyleId = "style_1";

const TEMP_EMOJI_STYLE_STORAGE_KEY = "media_player_char_emoji_style_temp";
export const DEFAULT_EMOJI_DISPLAY_STYLE: EmojiDisplayStyleId = "emoji_1";

export function loadTempCharacterDisplayStyle(): CharacterDisplayStyleId {
  if (typeof window === "undefined") return DEFAULT_CHARACTER_DISPLAY_STYLE;
  try {
    const raw = localStorage.getItem(TEMP_STYLE_STORAGE_KEY);
    if (raw === "style_1" || raw === "style_7") {
      return raw;
    }
  } catch {}
  return DEFAULT_CHARACTER_DISPLAY_STYLE;
}

export function saveTempCharacterDisplayStyle(styleId: CharacterDisplayStyleId): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TEMP_STYLE_STORAGE_KEY, styleId);
  } catch {}
}

export function loadTempEmojiDisplayStyle(): EmojiDisplayStyleId {
  if (typeof window === "undefined") return DEFAULT_EMOJI_DISPLAY_STYLE;
  try {
    const raw = localStorage.getItem(TEMP_EMOJI_STYLE_STORAGE_KEY) as EmojiDisplayStyleId | null;
    if (raw && EMOJI_DISPLAY_STYLES.some((s) => s.id === raw)) {
      return raw;
    }
  } catch {}
  return DEFAULT_EMOJI_DISPLAY_STYLE;
}

export function saveTempEmojiDisplayStyle(styleId: EmojiDisplayStyleId): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TEMP_EMOJI_STYLE_STORAGE_KEY, styleId);
  } catch {}
}

export interface ResolvedCueSpeaker {
  id: string;
  name: string;
  avatarUrl: string;
}

/* ============================================================================
   UNIFIED MERGED [AVATAR + EMOJI] ELEMENT (10 Cohesive Single-Unit Styles)
   No overlapping over the face, no clutter in the sentence area.
   ============================================================================ */
const MergedAvatarEmojiUnit: React.FC<{
  avatarUrl: string;
  name: string;
  emoji?: string | null;
  emojiStyleId: EmojiDisplayStyleId;
  isSkyTheme: boolean;
  isCurrent?: boolean;
  compact?: boolean;
}> = ({
  avatarUrl,
  name,
  emoji,
  emojiStyleId,
  isSkyTheme,
  isCurrent = false,
  compact = false
}) => {
  const cleanEmoji = emoji?.trim() || "";
  const shellBorder = isCurrent
    ? isSkyTheme
      ? "border-[#5EC6F2] ring-1 ring-[#5EC6F2]/40 shadow-[0_0_12px_rgba(94,198,242,0.22)]"
      : "border-blue-400 ring-1 ring-blue-400/40 shadow-[0_0_12px_rgba(96,165,250,0.25)]"
    : isSkyTheme
    ? "border-white/15"
    : "border-slate-700/90";

  const shellSurface = isSkyTheme ? "bg-[#151A22]/95" : "bg-slate-900/95";
  const dividerColor = isSkyTheme ? "bg-white/12" : "bg-slate-700/80";
  const moodBg = isSkyTheme ? "bg-[#5EC6F2]/10" : "bg-indigo-500/12";

  const renderImg = (cls: string) =>
    avatarUrl ? (
      <img src={avatarUrl} alt={name} className={`${cls} object-cover shrink-0 block`} />
    ) : (
      <span
        className={`${cls} shrink-0 flex items-center justify-center font-black text-xs ${
          isSkyTheme ? "bg-[#5EC6F2]/25 text-[#5EC6F2]" : "bg-indigo-500/30 text-indigo-200"
        }`}
      >
        {name.slice(0, 1)}
      </span>
    );

  // Fallback when cue has character but no emoji yet: clean portrait
  if (!cleanEmoji) {
    const dim = compact ? "w-9 h-9" : "w-11 h-11";
    return (
      <div className={`rounded-full p-0.5 border ${shellBorder} ${shellSurface} shrink-0 inline-flex`}>
        {renderImg(`${dim} rounded-full`)}
      </div>
    );
  }

  switch (emojiStyleId) {
    // 1. Horizontal Pill Capsule (Avatar -> Emoji inside one elongated pill)
    case "emoji_1":
      return (
        <div
          dir="rtl"
          className={`inline-flex items-center gap-1.5 p-0.5 pl-2.5 rounded-full border ${shellBorder} ${shellSurface} shrink-0`}
        >
          {renderImg(compact ? "w-8 h-8 rounded-full" : "w-10 h-10 rounded-full")}
          <span className={`w-px ${compact ? "h-4" : "h-5"} ${dividerColor}`} />
          <span className={`${compact ? "text-base" : "text-lg"} leading-none select-none`}>{cleanEmoji}</span>
        </div>
      );

    // 2. Vertical Totem Capsule (Avatar on top, Emoji tucked underneath inside one vertical pill)
    case "emoji_2":
      return (
        <div
          className={`inline-flex flex-col items-center gap-1 p-0.5 pb-1.5 rounded-full border ${shellBorder} ${shellSurface} shrink-0`}
        >
          {renderImg(compact ? "w-8 h-8 rounded-full" : "w-10 h-10 rounded-full")}
          <span className={`${compact ? "text-sm" : "text-base"} leading-none select-none`}>{cleanEmoji}</span>
        </div>
      );

    // 3. Split Vertical Tile (Rounded box divided cleanly side-by-side)
    case "emoji_3":
      return (
        <div
          dir="rtl"
          className={`inline-flex items-stretch rounded-2xl overflow-hidden border ${shellBorder} ${shellSurface} shrink-0`}
        >
          {renderImg(compact ? "w-9 h-9" : "w-11 h-11")}
          <div
            className={`flex items-center justify-center border-r border-white/10 ${moodBg} ${
              compact ? "w-7 h-9 text-sm" : "w-9 h-11 text-base"
            } leading-none select-none`}
          >
            {cleanEmoji}
          </div>
        </div>
      );

    // 4. Top-Mood Crown Card (Emoji strip on top connected seamlessly to portrait below)
    case "emoji_4":
      return (
        <div
          className={`inline-flex flex-col items-stretch rounded-2xl overflow-hidden border ${shellBorder} ${shellSurface} shrink-0`}
        >
          <div
            className={`flex items-center justify-center border-b border-white/10 ${moodBg} ${
              compact ? "h-5 text-xs" : "h-6 text-sm"
            } leading-none select-none`}
          >
            {cleanEmoji}
          </div>
          {renderImg(compact ? "w-9 h-8" : "w-11 h-10")}
        </div>
      );

    // 5. Pedestal Base Card (Portrait on top with a unified bottom chin holding the emoji)
    case "emoji_5":
      return (
        <div
          className={`inline-flex flex-col items-stretch rounded-2xl overflow-hidden border ${shellBorder} ${shellSurface} shrink-0`}
        >
          {renderImg(compact ? "w-9 h-8" : "w-11 h-10")}
          <div
            className={`flex items-center justify-center border-t border-white/10 ${moodBg} ${
              compact ? "h-5 text-xs" : "h-6 text-sm"
            } leading-none select-none`}
          >
            {cleanEmoji}
          </div>
        </div>
      );

    // 6. Reverse Horizontal Pill (Emoji leads on the right -> Avatar on the left inside one capsule)
    case "emoji_6":
      return (
        <div
          dir="rtl"
          className={`inline-flex items-center gap-1.5 p-0.5 pr-2.5 rounded-full border ${shellBorder} ${shellSurface} shrink-0`}
        >
          <span className={`${compact ? "text-base" : "text-lg"} leading-none select-none`}>{cleanEmoji}</span>
          <span className={`w-px ${compact ? "h-4" : "h-5"} ${dividerColor}`} />
          {renderImg(compact ? "w-8 h-8 rounded-full" : "w-10 h-10 rounded-full")}
        </div>
      );

    // 7. Docked Side-Tab Frame (Rounded avatar + smooth attached vertical mood wing)
    case "emoji_7":
      return (
        <div
          dir="rtl"
          className={`inline-flex items-center p-0.5 gap-0.5 rounded-2xl border ${shellBorder} ${shellSurface} shrink-0`}
        >
          {renderImg(compact ? "w-9 h-9 rounded-xl" : "w-11 h-11 rounded-xl")}
          <div
            className={`flex items-center justify-center rounded-xl ${moodBg} ${
              compact ? "w-7 h-9 text-sm" : "w-8 h-11 text-base"
            } leading-none select-none`}
          >
            {cleanEmoji}
          </div>
        </div>
      );

    // 8. Equal-Height Twin Pill (Avatar circle and Emoji circle sized identically inside one outer pill)
    case "emoji_8":
      return (
        <div
          dir="rtl"
          className={`inline-flex items-center gap-1 p-0.5 rounded-full border ${shellBorder} ${shellSurface} shrink-0`}
        >
          {renderImg(compact ? "w-8 h-8 rounded-full" : "w-10 h-10 rounded-full")}
          <span
            className={`inline-flex items-center justify-center rounded-full ${moodBg} ${
              compact ? "w-8 h-8 text-base" : "w-10 h-10 text-xl"
            } leading-none select-none`}
          >
            {cleanEmoji}
          </span>
        </div>
      );

    // 9. Glass Totem Tile (Vertical pill-rectangle with padded portrait + emoji pill below inside one shell)
    case "emoji_9":
      return (
        <div
          className={`inline-flex flex-col items-center gap-1 p-1 rounded-2xl border ${shellBorder} ${shellSurface} shrink-0`}
        >
          {renderImg(compact ? "w-8 h-8 rounded-xl" : "w-10 h-10 rounded-xl")}
          <span
            className={`w-full flex items-center justify-center rounded-lg ${moodBg} ${
              compact ? "py-0.5 text-xs" : "py-0.5 text-sm"
            } leading-none select-none`}
          >
            {cleanEmoji}
          </span>
        </div>
      );

    // 10. Wide Stadium Tray (Soft rectangular stadium tray housing square-rounded avatar + emoji)
    case "emoji_10":
    default:
      return (
        <div
          dir="rtl"
          className={`inline-flex items-center gap-1.5 p-1 pl-2 rounded-2xl border ${shellBorder} ${shellSurface} shrink-0`}
        >
          {renderImg(compact ? "w-8 h-8 rounded-xl" : "w-10 h-10 rounded-xl")}
          <span className={`${compact ? "text-base" : "text-lg"} leading-none select-none`}>{cleanEmoji}</span>
        </div>
      );
  }
};

/* ============================================================================
   STAGE FLOATING SPEAKER BADGE (Shown above subtitle on Audio/Video stage)
   ============================================================================ */
export const StageSpeakerBadge: React.FC<{
  speaker: ResolvedCueSpeaker;
  styleId: CharacterDisplayStyleId;
  isSkyTheme: boolean;
  emoji?: string | null;
  emojiStyleId?: EmojiDisplayStyleId;
}> = ({ speaker, styleId, isSkyTheme, emoji, emojiStyleId = "emoji_1" }) => {
  const hasEmoji = Boolean(emoji && emoji.trim());

  if (styleId === "style_7") {
    return (
      <div dir="rtl" className="flex flex-col items-center gap-1">
        {hasEmoji ? (
          <MergedAvatarEmojiUnit
            avatarUrl={speaker.avatarUrl}
            name={speaker.name}
            emoji={emoji}
            emojiStyleId={emojiStyleId}
            isSkyTheme={isSkyTheme}
            isCurrent={true}
          />
        ) : (
          <img
            src={speaker.avatarUrl}
            alt={speaker.name}
            className={`w-12 h-12 rounded-full object-cover border-2 ${
              isSkyTheme ? "border-[#5EC6F2]/70" : "border-blue-400/70"
            } shadow-[0_4px_18px_rgba(0,0,0,0.75)]`}
          />
        )}
        <span className="px-3 py-0.5 rounded-full bg-black/80 backdrop-blur-md border border-white/15 text-xs font-bold text-white shadow">
          {speaker.name}
        </span>
      </div>
    );
  }

  return (
    <div dir="rtl" className="inline-flex items-center gap-2.5 bg-black/80 backdrop-blur-md border border-white/20 rounded-2xl p-1 pl-3.5 shadow-2xl">
      {hasEmoji ? (
        <MergedAvatarEmojiUnit
          avatarUrl={speaker.avatarUrl}
          name={speaker.name}
          emoji={emoji}
          emojiStyleId={emojiStyleId}
          isSkyTheme={isSkyTheme}
          isCurrent={true}
          compact={true}
        />
      ) : (
        <img
          src={speaker.avatarUrl}
          alt={speaker.name}
          className={`w-10 h-10 rounded-full object-cover border-2 ${
            isSkyTheme ? "border-[#5EC6F2]/70" : "border-blue-400/70"
          } shrink-0`}
        />
      )}
      <span className="text-xs sm:text-[13px] font-bold text-white leading-none">
        {speaker.name}
      </span>
    </div>
  );
};

/* ============================================================================
   TRANSCRIPT CUE ROW RENDERER (Style 1 & Style 7 + 10 Unified Avatar-Emoji Units)
   ============================================================================ */
export interface TranscriptCueRowProps {
  cue: SubtitleCue;
  speaker: ResolvedCueSpeaker | null;
  isSameSpeakerAsPrev: boolean;
  styleId: CharacterDisplayStyleId;
  cueEmoji?: string | null;
  emojiStyleId?: EmojiDisplayStyleId;
  isCurrent: boolean;
  activeCueRef: React.RefObject<HTMLDivElement | null>;
  isSkyTheme: boolean;
  isSkyStudio: boolean;
  isSkyMinimal: boolean;
  showCueTimestamps: boolean;
  formattedTime: string;
  textDir: "rtl" | "ltr";
  matchingSecText?: string;
  matchingSecDir?: "rtl" | "ltr";
  showDualSubtitles: boolean;
  isMenuOpen: boolean;
  onSelectCue: () => void;
  onDoubleClickCue: (e: React.MouseEvent) => void;
  onSeekToCue: (e: React.MouseEvent) => void;
  onOpenSpeakerPicker: (e: React.MouseEvent) => void;
  onOpenShadowing: (e: React.MouseEvent) => void;
  onToggleCueMenu: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export const TranscriptCueRow: React.FC<TranscriptCueRowProps> = ({
  cue,
  speaker,
  isSameSpeakerAsPrev,
  styleId,
  cueEmoji,
  emojiStyleId = "emoji_1",
  isCurrent,
  activeCueRef,
  isSkyTheme,
  isSkyStudio,
  isSkyMinimal,
  showCueTimestamps,
  formattedTime,
  textDir,
  matchingSecText,
  matchingSecDir,
  showDualSubtitles,
  isMenuOpen,
  onSelectCue,
  onDoubleClickCue,
  onSeekToCue,
  onOpenSpeakerPicker,
  onOpenShadowing,
  onToggleCueMenu
}) => {
  const cleanEmoji = cueEmoji?.trim() || "";

  const rowBaseSurface = isSkyStudio
    ? `px-3.5 py-2.5 ${isCurrent ? "bg-[#222831] text-white" : "hover:bg-white/[0.03] text-[#D1D5DB] hover:text-white"}`
    : isSkyMinimal
    ? `px-2 py-2 rounded-xl ${isCurrent ? "bg-white/[0.04] text-white" : "hover:bg-white/[0.02] text-[#D1D5DB] hover:text-white"}`
    : `px-2.5 py-2.5 rounded-xl border ${
        isCurrent
          ? "bg-blue-600/25 border-blue-500/80 text-white shadow-xs"
          : "border-transparent hover:bg-slate-800/80 text-slate-300 hover:text-white"
      }`;

  const timestampBtn = showCueTimestamps ? (
    <button
      type="button"
      onClick={onSeekToCue}
      className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold shrink-0 transition-colors cursor-pointer border ${
        isSkyTheme
          ? isCurrent
            ? "bg-[#5EC6F2] border-[#5EC6F2] text-[#0E171D]"
            : "bg-white/[0.05] text-[#5EC6F2] border-white/[0.08]"
          : isCurrent
          ? "bg-blue-600 border-blue-500 text-white shadow-xs"
          : "bg-slate-950 text-blue-400 group-hover:bg-blue-950 border-slate-800"
      }`}
      title="اضغط للانتقال لهذا التوقيت"
    >
      {formattedTime}
    </button>
  ) : null;

  const actionsGroup = (
    <div className="relative shrink-0 self-center flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={onOpenShadowing}
        className={`p-1.5 rounded-lg transition-colors cursor-pointer flex items-center justify-center border-0 outline-none ${
          isSkyTheme
            ? isCurrent
              ? "text-[#9AA3AF] hover:text-[#5EC6F2]"
              : "text-[#6B7280] hover:text-[#5EC6F2]"
            : "text-slate-400 hover:text-purple-300 hover:bg-purple-500/20"
        }`}
        title="ممارسة الشادوينج والمحاكاة الصوتية (Shadowing)"
      >
        <Mic className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={onToggleCueMenu}
        className={`p-1 rounded-md transition-all cursor-pointer flex items-center justify-center border-0 outline-none ${
          isMenuOpen
            ? isSkyTheme
              ? "bg-[#5EC6F2] text-[#0E171D]"
              : "bg-blue-600 text-white shadow-xs"
            : isSkyTheme
            ? "opacity-60 group-hover:opacity-100 text-[#9AA3AF] hover:text-white hover:bg-white/[0.06]"
            : "hover:bg-slate-700/60 text-slate-400 hover:text-white"
        }`}
        title="خيارات"
      >
        <MoreVertical className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  // Pure, clean, distraction-free sentence area (NO emojis scattered inside text block)
  const mainTextBlock = (
    <>
      <p
        dir="rtl"
        className={`text-right ${
          isSkyTheme ? "text-[13px] sm:text-[13.5px]" : "text-xs"
        } leading-relaxed font-sans font-medium break-words ${
          isCurrent ? "text-white font-semibold" : isSkyTheme ? "text-[#D1D5DB]" : "text-slate-200"
        }`}
      >
        <bdi dir={textDir}>{cue.text}</bdi>
      </p>
      {showDualSubtitles && matchingSecText && (
        <p
          dir="rtl"
          className={`text-right text-[11px] font-medium pt-0.5 break-words ${
            isSkyTheme
              ? "text-[#7DD3FC] border-t border-white/[0.06]"
              : "text-emerald-300 border-t border-slate-700/60"
          }`}
        >
          <bdi dir={matchingSecDir || "rtl"}>{matchingSecText}</bdi>
        </p>
      )}
    </>
  );

  const activeAccentColor = isSkyTheme ? "text-[#5EC6F2]" : "text-blue-300";

  const wrapRow = (extraClass: string, children: React.ReactNode) => (
    <div
      key={cue.id}
      ref={isCurrent ? activeCueRef : null}
      data-active-cue={isCurrent ? "true" : undefined}
      onClick={onSelectCue}
      onDoubleClick={onDoubleClickCue}
      className={`transition-colors duration-150 cursor-pointer group ${rowBaseSurface} ${extraClass}`}
      title="نقرة للانتقال • نقرتان لمحادثة الذكاء الاصطناعي مع الجملة"
    >
      {children}
    </div>
  );

  if (!speaker) {
    return wrapRow("flex items-center justify-between gap-2.5", (
      <>
        {isSkyTheme && (
          <span
            className={`w-[3.5px] self-stretch rounded-full shrink-0 transition-opacity ${
              isCurrent ? "bg-[#5EC6F2] opacity-100" : "bg-transparent opacity-0"
            }`}
          />
        )}
        {timestampBtn}
        <div className="flex-1 min-w-0 space-y-0.5 text-right" dir="rtl">
          {mainTextBlock}
        </div>
        {actionsGroup}
      </>
    ));
  }

  /* ==============================================================
     STYLE 7: Grouped Speaker Flow (Unified Avatar+Emoji Header on Switch)
     ============================================================== */
  if (styleId === "style_7") {
    return wrapRow("flex flex-col gap-1.5", (
      <>
        {!isSameSpeakerAsPrev && (
          <div className="flex items-center justify-between gap-2 pt-0.5" dir="rtl">
            <button
              type="button"
              onClick={onOpenSpeakerPicker}
              className="inline-flex items-center gap-2.5 cursor-pointer min-w-0"
              title="اضغط لتغيير الشخصية أو إزالتها"
            >
              <MergedAvatarEmojiUnit
                avatarUrl={speaker.avatarUrl}
                name={speaker.name}
                emoji={cleanEmoji}
                emojiStyleId={emojiStyleId}
                isSkyTheme={isSkyTheme}
                isCurrent={isCurrent}
              />
              <span
                className={`text-xs sm:text-[13px] font-black truncate ${
                  isCurrent ? activeAccentColor : "text-white"
                }`}
              >
                {speaker.name}
              </span>
            </button>
            <div className="flex items-center gap-1 shrink-0">
              {timestampBtn}
              {actionsGroup}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 w-full" dir="rtl">
          <div
            className={`flex-1 min-w-0 flex items-start gap-2 pr-3 mr-4 border-r-2 ${
              isCurrent
                ? isSkyTheme
                  ? "border-[#5EC6F2]"
                  : "border-blue-400"
                : "border-white/15"
            }`}
          >
            {isSameSpeakerAsPrev && cleanEmoji && (
              <span
                className="text-sm leading-none select-none shrink-0 mt-0.5 opacity-90"
                title="مشاعر المتحدث في هذه الجملة"
              >
                {cleanEmoji}
              </span>
            )}
            <div className="flex-1 min-w-0 space-y-1">{mainTextBlock}</div>
          </div>
          {isSameSpeakerAsPrev && (
            <div className="flex items-center gap-1 shrink-0">
              {timestampBtn}
              {actionsGroup}
            </div>
          )}
        </div>
      </>
    ));
  }

  /* ==============================================================
     STYLE 1: Large Side Portrait (Merged [Avatar + Emoji] Single Element)
     ============================================================== */
  return wrapRow("flex items-start justify-between gap-2.5", (
    <>
      {isSkyTheme && (
        <span
          className={`w-[3.5px] self-stretch rounded-full shrink-0 transition-opacity ${
            isCurrent ? "bg-[#5EC6F2] opacity-100" : "bg-transparent opacity-0"
          }`}
        />
      )}

      <button
        type="button"
        onClick={onOpenSpeakerPicker}
        className="shrink-0 mt-0.5 cursor-pointer focus:outline-none transition-transform group-hover:scale-[1.02]"
        title="اضغط لتغيير الشخصية أو إزالتها"
      >
        <MergedAvatarEmojiUnit
          avatarUrl={speaker.avatarUrl}
          name={speaker.name}
          emoji={cleanEmoji}
          emojiStyleId={emojiStyleId}
          isSkyTheme={isSkyTheme}
          isCurrent={isCurrent}
        />
      </button>

      <div className="flex-1 min-w-0 space-y-1 text-right" dir="rtl">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenSpeakerPicker}
            className={`text-xs font-extrabold truncate cursor-pointer hover:underline ${
              isCurrent ? activeAccentColor : isSkyTheme ? "text-[#7DD3FC]" : "text-indigo-300"
            }`}
          >
            {speaker.name}
          </button>
          {timestampBtn}
        </div>
        {mainTextBlock}
      </div>

      {actionsGroup}
    </>
  ));
};

/* ============================================================================
   CHARACTER & EMOJI DISPLAY SETTINGS MODAL (2 Char Styles + 10 Unified Emoji Units)
   ============================================================================ */
export const CharacterStylePickerModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  selectedStyle: CharacterDisplayStyleId;
  onSelectStyle: (styleId: CharacterDisplayStyleId) => void;
  charactersHidden: boolean;
  onToggleCharactersHidden: () => void;
  hasClassifiedCharactersInClip: boolean;
  onClearCharactersFromClip: () => Promise<void>;
  selectedEmojiStyle: EmojiDisplayStyleId;
  onSelectEmojiStyle: (styleId: EmojiDisplayStyleId) => void;
  emojisHidden: boolean;
  onToggleEmojisHidden: () => void;
  hasClassifiedEmojisInClip: boolean;
  onClearEmojisFromClip: () => Promise<void>;
  sampleCharacter?: MediaCharacter | null;
  playerTheme?: "classic" | "sky_studio" | "sky_minimal";
}> = ({
  isOpen,
  onClose,
  selectedStyle,
  onSelectStyle,
  charactersHidden,
  onToggleCharactersHidden,
  hasClassifiedCharactersInClip,
  onClearCharactersFromClip,
  selectedEmojiStyle,
  onSelectEmojiStyle,
  emojisHidden,
  onToggleEmojisHidden,
  hasClassifiedEmojisInClip,
  onClearEmojisFromClip,
  sampleCharacter,
  playerTheme = "classic"
}) => {
  const [confirmClearClip, setConfirmClearClip] = useState(false);
  const [isClearingClip, setIsClearingClip] = useState(false);
  const [confirmClearEmojis, setConfirmClearEmojis] = useState(false);
  const [isClearingEmojis, setIsClearingEmojis] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setConfirmClearClip(false);
      setIsClearingClip(false);
      setConfirmClearEmojis(false);
      setIsClearingEmojis(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isSkyTheme = playerTheme === "sky_studio" || playerTheme === "sky_minimal";
  const isSkyMinimal = playerTheme === "sky_minimal";

  const previewName = sampleCharacter?.name || "ماركوس";
  const previewAvatar = sampleCharacter?.avatarUrl || "";
  const previewEmoji = "🤨";
  const sampleText = "Wirklich? Das glaube ich nicht!";

  const renderAvatarThumb = (shapeClass: string) =>
    previewAvatar ? (
      <img src={previewAvatar} alt={previewName} className={`${shapeClass} object-cover shrink-0`} />
    ) : (
      <div
        className={`${shapeClass} shrink-0 flex items-center justify-center font-black text-xs ${
          isSkyTheme ? "bg-[#5EC6F2]/25 text-[#5EC6F2]" : "bg-indigo-500/30 text-indigo-200"
        }`}
      >
        {previewName.slice(0, 1)}
      </div>
    );

  const renderMiniPreview = (id: CharacterDisplayStyleId) => {
    if (id === "style_7") {
      return (
        <div className="space-y-1.5 text-right">
          <div className="flex items-center gap-2">
            {renderAvatarThumb("w-9 h-9 rounded-full border-2 border-[#5EC6F2]/60")}
            <span className="text-[11px] font-black text-[#5EC6F2] truncate">{previewName}</span>
          </div>
          <div className="text-[10.5px] text-slate-300 pr-2.5 mr-4 border-r-2 border-[#5EC6F2]/70 truncate">
            {sampleText}
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2.5">
        {renderAvatarThumb("w-10 h-10 rounded-full border-2 border-[#5EC6F2]/70")}
        <div className="min-w-0 flex-1 text-right">
          <div className="text-[11px] font-extrabold text-[#7DD3FC] truncate">{previewName}</div>
          <div className="text-[10.5px] text-slate-300 truncate">{sampleText}</div>
        </div>
      </div>
    );
  };

  const renderEmojiMiniPreview = (eid: EmojiDisplayStyleId) => (
    <div className="flex items-center gap-2.5 min-h-[48px]" dir="rtl">
      <MergedAvatarEmojiUnit
        avatarUrl={previewAvatar}
        name={previewName}
        emoji={previewEmoji}
        emojiStyleId={eid}
        isSkyTheme={isSkyTheme}
        isCurrent={true}
        compact={true}
      />
      <div className="min-w-0 flex-1 text-right">
        <div className="text-[10.5px] font-bold text-[#7DD3FC] truncate">{previewName}</div>
        <div className="text-[10.5px] text-slate-300 truncate">Wirklich?</div>
      </div>
    </div>
  );

  const handleConfirmClear = async () => {
    setIsClearingClip(true);
    try {
      await onClearCharactersFromClip();
      setConfirmClearClip(false);
    } finally {
      setIsClearingClip(false);
    }
  };

  const handleConfirmClearEmojis = async () => {
    setIsClearingEmojis(true);
    try {
      await onClearEmojisFromClip();
      setConfirmClearEmojis(false);
    } finally {
      setIsClearingEmojis(false);
    }
  };

  const isBusy = isClearingClip || isClearingEmojis;

  return (
    <div
      className="fixed inset-0 z-[85] bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className={`rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[calc(var(--app-vh)*92)] text-slate-100 animate-scaleUp ${
          isSkyTheme
            ? isSkyMinimal
              ? "bg-[#121316] border border-white/[0.08]"
              : "bg-[#14171C] border border-white/[0.09]"
            : "bg-slate-900 border border-slate-700/80"
        }`}
      >
        {/* Header */}
        <div
          className={`p-3.5 sm:p-4 flex items-center justify-between shrink-0 ${
            isSkyTheme
              ? isSkyMinimal
                ? "bg-[#121316] border-b border-white/[0.06]"
                : "bg-[#181B20] border-b border-white/[0.07]"
              : "bg-slate-950 border-b border-slate-800"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isSkyTheme
                  ? "bg-[#5EC6F2]/15 text-[#5EC6F2]"
                  : "bg-indigo-600 text-white shadow-md"
              }`}
            >
              <LayoutGrid className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                مظهر الشخصيات ودمج الإيموجي
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                الصورة والإيموجي في عنصر واحد مدمج بدون تشتيت منطقة الجمل (10 أفكار مؤقتة).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer disabled:opacity-40 ${
              isSkyTheme
                ? "text-slate-400 hover:text-white bg-white/[0.05] hover:bg-white/[0.1]"
                : "text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800"
            }`}
            title="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4 custom-scrollbar">
          {/* 1. Two Character Display Shapes */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-300">شكل عرض الشخصيات:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CHARACTER_DISPLAY_STYLES.map((styleMeta) => {
                const isSelected = !charactersHidden && selectedStyle === styleMeta.id;
                return (
                  <button
                    key={styleMeta.id}
                    type="button"
                    onClick={() => {
                      if (charactersHidden) {
                        onToggleCharactersHidden();
                      }
                      onSelectStyle(styleMeta.id);
                    }}
                    className={`text-right rounded-2xl p-3 border transition-all cursor-pointer flex flex-col gap-2.5 ${
                      isSelected
                        ? isSkyTheme
                          ? "bg-[#5EC6F2]/12 border-[#5EC6F2] ring-1 ring-[#5EC6F2]/40"
                          : "bg-indigo-600/20 border-indigo-400 ring-1 ring-indigo-400/40"
                        : isSkyTheme
                        ? "bg-white/[0.03] hover:bg-white/[0.06] border-white/[0.07]"
                        : "bg-slate-950/70 hover:bg-slate-800/70 border-slate-800"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-lg text-[11px] font-black flex items-center justify-center shrink-0 ${
                            isSelected
                              ? isSkyTheme
                                ? "bg-[#5EC6F2] text-[#0E171D]"
                                : "bg-indigo-500 text-white"
                              : "bg-white/[0.08] text-slate-300"
                          }`}
                        >
                          {styleMeta.num}
                        </span>
                        <span className="text-xs font-bold text-white truncate">
                          {styleMeta.title}
                        </span>
                      </div>
                      {isSelected && (
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            isSkyTheme ? "bg-[#5EC6F2] text-[#0E171D]" : "bg-indigo-500 text-white"
                          }`}
                        >
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>

                    <div
                      className={`w-full rounded-xl p-2.5 border ${
                        isSkyTheme
                          ? "bg-[#121419] border-white/[0.06]"
                          : "bg-slate-900 border-slate-800"
                      }`}
                    >
                      {renderMiniPreview(styleMeta.id)}
                    </div>

                    <p className="text-[10.5px] text-slate-400 leading-snug">
                      {styleMeta.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. 10 Merged [Avatar + Emoji] Single-Unit Designs */}
          <div className="space-y-2 pt-1 border-t border-white/[0.07]">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Smile className={`w-4 h-4 ${isSkyTheme ? "text-[#5EC6F2]" : "text-indigo-400"}`} />
                <span>أشكال دمج الصورة والإيموجي (10 أفكار مؤقتة):</span>
              </p>
              <span className="text-[10.5px] text-slate-400">عنصر واحد مدمج بدون تداخل</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EMOJI_DISPLAY_STYLES.map((emMeta) => {
                const isSelected = !emojisHidden && selectedEmojiStyle === emMeta.id;
                return (
                  <button
                    key={emMeta.id}
                    type="button"
                    onClick={() => {
                      if (emojisHidden) {
                        onToggleEmojisHidden();
                      }
                      onSelectEmojiStyle(emMeta.id);
                    }}
                    className={`text-right rounded-2xl p-2.5 border transition-all cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? isSkyTheme
                          ? "bg-[#5EC6F2]/12 border-[#5EC6F2] ring-1 ring-[#5EC6F2]/40"
                          : "bg-indigo-600/20 border-indigo-400 ring-1 ring-indigo-400/40"
                        : isSkyTheme
                        ? "bg-white/[0.03] hover:bg-white/[0.06] border-white/[0.07]"
                        : "bg-slate-950/70 hover:bg-slate-800/70 border-slate-800"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`w-5.5 h-5.5 rounded-lg text-[10.5px] font-black flex items-center justify-center shrink-0 ${
                            isSelected
                              ? isSkyTheme
                                ? "bg-[#5EC6F2] text-[#0E171D]"
                                : "bg-indigo-500 text-white"
                              : "bg-white/[0.08] text-slate-300"
                          }`}
                        >
                          {emMeta.num}
                        </span>
                        <span className="text-[11.5px] font-bold text-white truncate">
                          {emMeta.title}
                        </span>
                      </div>
                      {isSelected && (
                        <span
                          className={`w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0 ${
                            isSkyTheme ? "bg-[#5EC6F2] text-[#0E171D]" : "bg-indigo-500 text-white"
                          }`}
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>

                    <div
                      className={`w-full rounded-xl px-2.5 py-2 border ${
                        isSkyTheme
                          ? "bg-[#121419] border-white/[0.06]"
                          : "bg-slate-900 border-slate-800"
                      }`}
                    >
                      {renderEmojiMiniPreview(emMeta.id)}
                    </div>

                    <p className="text-[10px] text-slate-400 leading-snug">
                      {emMeta.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Hide / Turn Off Characters & Emojis in This Clip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div
              className={`rounded-2xl p-3 border space-y-2 ${
                charactersHidden
                  ? "bg-amber-500/10 border-amber-500/40"
                  : isSkyTheme
                  ? "bg-white/[0.03] border-white/[0.07]"
                  : "bg-slate-950/70 border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    {charactersHidden ? (
                      <EyeOff className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <Eye className={`w-4 h-4 shrink-0 ${isSkyTheme ? "text-[#5EC6F2]" : "text-indigo-400"}`} />
                    )}
                    <span>إطفاء الشخصيات</span>
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {charactersHidden ? "الشخصيات مخفية في هذا المقطع." : "يخفي صور وأسماء الشخصيات دون حذفها."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onToggleCharactersHidden}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer shrink-0 ${
                    charactersHidden
                      ? isSkyTheme
                        ? "bg-[#5EC6F2] hover:bg-[#77D2F7] text-[#0E171D]"
                        : "bg-indigo-600 hover:bg-indigo-500 text-white"
                      : "bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/40"
                  }`}
                >
                  {charactersHidden ? "تشغيل" : "إطفاء"}
                </button>
              </div>
            </div>

            <div
              className={`rounded-2xl p-3 border space-y-2 ${
                emojisHidden
                  ? "bg-amber-500/10 border-amber-500/40"
                  : isSkyTheme
                  ? "bg-white/[0.03] border-white/[0.07]"
                  : "bg-slate-950/70 border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    {emojisHidden ? (
                      <EyeOff className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <Smile className={`w-4 h-4 shrink-0 ${isSkyTheme ? "text-[#5EC6F2]" : "text-indigo-400"}`} />
                    )}
                    <span>إطفاء الإيموجي</span>
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {emojisHidden ? "الإيموجي مخفي مؤقتاً في هذا المقطع." : "يخفي الإيموجي المدمج دون حذفه."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onToggleEmojisHidden}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer shrink-0 ${
                    emojisHidden
                      ? isSkyTheme
                        ? "bg-[#5EC6F2] hover:bg-[#77D2F7] text-[#0E171D]"
                        : "bg-indigo-600 hover:bg-indigo-500 text-white"
                      : "bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/40"
                  }`}
                >
                  {emojisHidden ? "تشغيل" : "إطفاء"}
                </button>
              </div>
            </div>
          </div>

          {/* 4. Permanently Clear Emojis / Characters from This Clip */}
          {hasClassifiedEmojisInClip && (
            <div
              className={`rounded-2xl p-3 border space-y-2 ${
                isSkyTheme
                  ? "bg-rose-500/[0.05] border-rose-500/25"
                  : "bg-rose-950/20 border-rose-500/30"
              }`}
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-rose-200 flex items-center gap-1.5">
                    <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>إلغاء الإيموجي من هذا المقطع نهائياً</span>
                  </p>
                  <p className="text-[10.5px] text-slate-400 mt-0.5">
                    يزيل الإيموجي فقط مع بقاء الشخصيات المصنّفة كما هي.
                  </p>
                </div>

                {!confirmClearEmojis ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearEmojis(true)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/40 cursor-pointer shrink-0"
                  >
                    حذف الإيموجي
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isClearingEmojis}
                      onClick={handleConfirmClearEmojis}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer flex items-center gap-1 disabled:opacity-50"
                    >
                      {isClearingEmojis && <Loader2 className="w-3 h-3 animate-spin" />}
                      <span>تأكيد الحذف</span>
                    </button>
                    <button
                      type="button"
                      disabled={isClearingEmojis}
                      onClick={() => setConfirmClearEmojis(false)}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                    >
                      تراجع
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {hasClassifiedCharactersInClip && (
            <div
              className={`rounded-2xl p-3 border space-y-2 ${
                isSkyTheme
                  ? "bg-rose-500/[0.06] border-rose-500/25"
                  : "bg-rose-950/25 border-rose-500/30"
              }`}
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-rose-200 flex items-center gap-1.5">
                    <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>إلغاء الشخصيات من هذا المقطع نهائياً</span>
                  </p>
                  <p className="text-[10.5px] text-slate-400 mt-0.5">
                    يزيل ربط الشخصيات والإيموجي عن جميع جمل هذا المقطع (دون حذف الشخصيات من المكتبة).
                  </p>
                </div>

                {!confirmClearClip ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearClip(true)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/40 cursor-pointer shrink-0"
                  >
                    إلغاء من المقطع
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isClearingClip}
                      onClick={handleConfirmClear}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer flex items-center gap-1 disabled:opacity-50"
                    >
                      {isClearingClip && <Loader2 className="w-3 h-3 animate-spin" />}
                      <span>تأكيد الإلغاء</span>
                    </button>
                    <button
                      type="button"
                      disabled={isClearingClip}
                      onClick={() => setConfirmClearClip(false)}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                    >
                      تراجع
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className={`p-3.5 sm:p-4 flex justify-end shrink-0 ${
            isSkyTheme
              ? isSkyMinimal
                ? "bg-[#121316] border-t border-white/[0.06]"
                : "bg-[#181B20] border-t border-white/[0.07]"
              : "bg-slate-950 border-t border-slate-800"
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className={`px-5 py-2 rounded-xl text-xs font-black transition-colors cursor-pointer ${
              isSkyTheme
                ? "bg-[#5EC6F2] hover:bg-[#77D2F7] text-[#0E171D]"
                : "bg-indigo-600 hover:bg-indigo-500 text-white"
            }`}
          >
            تم
          </button>
        </div>
      </div>
    </div>
  );
};
