import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Headphones,
  Layers,
  Lightbulb,
  List,
  MapPin,
  Minus,
  Moon,
  Plus,
  ScrollText,
  Sun
} from 'lucide-react';
import { ReaderSettings, ReadingProgress, StoryEntry, ThemeMode } from '../types';
import { NarrationSegment } from '../hooks/useStoryAudio';
import { ArabicVoiceOption } from '../utils/arabicNarration';
import { StoryIconSVG } from './IslamicIcons';

const PARAGRAPHS_PER_PAGE = 3;

interface StoryReaderViewProps {
  story: StoryEntry;
  settings: ReaderSettings;
  initialProgress?: ReadingProgress | null;
  isFavorite: boolean;
  isOffline: boolean;
  activeSegment: NarrationSegment | null;
  voiceOptions: ArabicVoiceOption[];
  selectedVoiceId: string;
  onSelectVoice: (voiceId: string) => void;
  prevStory?: StoryEntry;
  nextStory?: StoryEntry;
  onBack: () => void;
  onSelectStory: (storyId: string) => void;
  onToggleFavorite: (storyId: string) => void;
  onToggleOffline: (story: StoryEntry) => void;
  onPlayStory: (story: StoryEntry, chapterId?: string, paragraphIndex?: number) => void;
  onRestartStory: (story: StoryEntry) => void;
  onUpdateSettings: (partial: Partial<ReaderSettings>) => void;
  onSaveProgress: (storyId: string, chapterId: string, paragraphIndex: number) => void;
}

export const StoryReaderView: React.FC<StoryReaderViewProps> = ({
  story,
  settings,
  initialProgress,
  isFavorite,
  isOffline,
  activeSegment,
  prevStory,
  nextStory,
  onBack,
  onSelectStory,
  onToggleFavorite,
  onToggleOffline,
  onPlayStory,
  onUpdateSettings,
  onSaveProgress
}) => {
  const [readingMode, setReadingMode] = useState<'book' | 'scroll'>('book');
  const [tocOpen, setTocOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState(() => {
    if (initialProgress && story.chapters.some((c) => c.id === initialProgress.chapterId)) {
      return initialProgress.chapterId;
    }
    return story.chapters[0]?.id ?? '';
  });
  const [activePageIndex, setActivePageIndex] = useState(() => {
    if (initialProgress && story.chapters.some((c) => c.id === initialProgress.chapterId)) {
      return Math.floor((initialProgress.paragraphIndex || 0) / PARAGRAPHS_PER_PAGE);
    }
    return 0;
  });

  const readerCardRef = useRef<HTMLDivElement | null>(null);

  // Reset or restore progress when story changes
  useEffect(() => {
    if (initialProgress && initialProgress.storyId === story.id) {
      const chExists = story.chapters.find((c) => c.id === initialProgress.chapterId);
      if (chExists) {
        const pageIdx = Math.min(
          Math.max(0, Math.floor((initialProgress.paragraphIndex || 0) / PARAGRAPHS_PER_PAGE)),
          Math.max(0, Math.ceil(chExists.paragraphs.length / PARAGRAPHS_PER_PAGE) - 1)
        );
        setActiveChapterId(chExists.id);
        setActivePageIndex(pageIdx);
        return;
      }
    }
    const firstId = story.chapters[0]?.id ?? '';
    setActiveChapterId(firstId);
    setActivePageIndex(0);
    onSaveProgress(story.id, firstId, 0);
  }, [story.id]);

  // Smooth scroll to active TTS paragraph and sync book chapter/page
  useEffect(() => {
    if (activeSegment && activeSegment.storyId === story.id) {
      setActiveChapterId(activeSegment.chapterId);
      const targetPage = Math.floor(activeSegment.paragraphIndex / PARAGRAPHS_PER_PAGE);
      setActivePageIndex(targetPage);
      window.setTimeout(() => {
        const el = document.getElementById(`para-${activeSegment.chapterId}-${activeSegment.paragraphIndex}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 60);
    }
  }, [activeSegment, story.id]);

  const activeChapterIndex = useMemo(() => {
    const idx = story.chapters.findIndex((c) => c.id === activeChapterId);
    return idx >= 0 ? idx : 0;
  }, [story.chapters, activeChapterId]);

  const activeChapter = story.chapters[activeChapterIndex] ?? story.chapters[0];

  const totalChapterPages = activeChapter
    ? Math.max(1, Math.ceil(activeChapter.paragraphs.length / PARAGRAPHS_PER_PAGE))
    : 1;

  const safePageIndex = Math.min(activePageIndex, totalChapterPages - 1);

  // Total pages across the entire book for overall progress indicator
  const bookStats = useMemo(() => {
    let totalPages = 0;
    let currentGlobalPage = 0;
    story.chapters.forEach((ch, idx) => {
      const chPages = Math.max(1, Math.ceil(ch.paragraphs.length / PARAGRAPHS_PER_PAGE));
      if (idx < activeChapterIndex) {
        currentGlobalPage += chPages;
      } else if (idx === activeChapterIndex) {
        currentGlobalPage += safePageIndex + 1;
      }
      totalPages += chPages;
    });
    const totalParagraphs = story.chapters.reduce((sum, ch) => sum + ch.paragraphs.length, 0);
    const totalEvidences = story.chapters.reduce((sum, ch) => sum + ch.evidences.length, 0);
    return { totalPages, currentGlobalPage, totalParagraphs, totalEvidences };
  }, [story.chapters, activeChapterIndex, safePageIndex]);

  const goToChapterPage = (chapterId: string, pageIdx: number, shouldScroll = true) => {
    setActiveChapterId(chapterId);
    setActivePageIndex(pageIdx);
    onSaveProgress(story.id, chapterId, pageIdx * PARAGRAPHS_PER_PAGE);
    if (shouldScroll) {
      if (readingMode === 'book') {
        readerCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        document.getElementById(`chapter-${chapterId}`)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleNextPageOrChapter = () => {
    if (safePageIndex + 1 < totalChapterPages) {
      goToChapterPage(activeChapter.id, safePageIndex + 1);
    } else if (activeChapterIndex + 1 < story.chapters.length) {
      const nextCh = story.chapters[activeChapterIndex + 1];
      goToChapterPage(nextCh.id, 0);
    }
  };

  const handlePrevPageOrChapter = () => {
    if (safePageIndex > 0) {
      goToChapterPage(activeChapter.id, safePageIndex - 1);
    } else if (activeChapterIndex > 0) {
      const prevCh = story.chapters[activeChapterIndex - 1];
      const prevChPages = Math.max(1, Math.ceil(prevCh.paragraphs.length / PARAGRAPHS_PER_PAGE));
      goToChapterPage(prevCh.id, prevChPages - 1);
    }
  };

  const isFirstPageOfBook = activeChapterIndex === 0 && safePageIndex === 0;
  const isLastPageOfBook =
    activeChapterIndex === story.chapters.length - 1 && safePageIndex === totalChapterPages - 1;

  const themeBtns: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: 'مضيء', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'sepia', label: 'مخطوطة', icon: <ScrollText className="w-3.5 h-3.5" /> },
    { id: 'night', label: 'ليلي', icon: <Moon className="w-3.5 h-3.5" /> }
  ];

  const renderChapterParagraphs = (ch: typeof activeChapter, startIdx: number, endIdx: number) => {
    const slice = ch.paragraphs.slice(startIdx, endIdx);
    return (
      <div className="space-y-4">
        {slice.map((para, idx) => {
          const pIdx = startIdx + idx;
          const isSpeakingThis =
            activeSegment?.storyId === story.id &&
            activeSegment?.chapterId === ch.id &&
            activeSegment?.paragraphIndex === pIdx;
          return (
            <p
              key={pIdx}
              id={`para-${ch.id}-${pIdx}`}
              className="font-story rounded-xl px-3 py-2 transition-colors"
              style={{
                fontSize: `${settings.fontSize}px`,
                lineHeight: settings.lineHeight,
                color: 'var(--text-primary)',
                backgroundColor: isSpeakingThis ? 'var(--highlight-tts)' : 'transparent',
                borderRight: isSpeakingThis
                  ? '4px solid var(--highlight-tts-border)'
                  : '4px solid transparent'
              }}
            >
              {para}
            </p>
          );
        })}
      </div>
    );
  };

  const renderChapterEvidences = (ch: typeof activeChapter) => {
    if (ch.evidences.length === 0) return null;
    return (
      <div className="pt-3 space-y-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="text-[11px] font-extrabold" style={{ color: 'var(--accent-gold)' }}>
          الشواهد والأدلة الموثّقة في هذا الفصل
        </div>
        {ch.evidences.map((ev, evIdx) => {
          const isQuran = ev.type === 'quran';
          return (
            <p
              key={evIdx}
              className={
                isQuran
                  ? 'font-quran text-sm sm:text-base leading-relaxed'
                  : 'font-story text-sm sm:text-base leading-relaxed'
              }
              style={{ color: 'var(--text-secondary)' }}
            >
              <span
                className="font-bold"
                style={{ color: isQuran ? 'var(--accent-emerald)' : 'var(--accent-gold)' }}
              >
                {isQuran ? '﴿' : '«'}
              </span>
              {ev.text}
              <span
                className="font-bold"
                style={{ color: isQuran ? 'var(--accent-emerald)' : 'var(--accent-gold)' }}
              >
                {isQuran ? '﴾' : '»'}
              </span>{' '}
              <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                ({ev.source})
              </span>
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pb-24 pt-3 space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl card-subtle text-sm font-bold cursor-pointer hover:opacity-85"
          style={{ color: 'var(--text-primary)' }}
        >
          <ArrowRight className="w-4 h-4" />
          <span>رجوع</span>
        </button>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => onToggleOffline(story)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold card-subtle cursor-pointer"
            style={{
              backgroundColor: isOffline ? 'var(--accent-emerald-soft)' : 'var(--bg-card)',
              color: isOffline ? 'var(--accent-emerald)' : 'var(--text-primary)'
            }}
          >
            {isOffline ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            <span>{isOffline ? 'محمّلة أوفلاين' : 'تحميل أوفلاين'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(story.id)}
            aria-label="إضافة للمفضلة"
            className="p-2 rounded-xl card-subtle cursor-pointer"
            style={{
              backgroundColor: isFavorite ? 'var(--accent-gold-soft)' : 'var(--bg-card)',
              color: isFavorite ? 'var(--accent-gold)' : 'var(--text-secondary)'
            }}
          >
            <Bookmark className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      {/* Hero Story Book Cover Header */}
      <div className="hero-banner-bg rounded-2xl p-5 sm:p-7 text-white relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'rgba(255,255,255,0.14)', border: '1px solid rgba(224,178,76,0.55)' }}
          >
            <StoryIconSVG iconKey={story.iconKey} className="w-8 h-8 text-[#F5D37A]" />
          </div>
          <div className="min-w-0 flex-1">
            <span
              className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full mb-2"
              style={{ backgroundColor: 'rgba(198,147,32,0.28)', color: '#FCE7A2' }}
            >
              مجلد كامل • {story.subCategory}
            </span>
            <h1 className="text-xl sm:text-3xl font-extrabold leading-tight">{story.name}</h1>
            <p className="text-sm sm:text-base mt-1 text-emerald-100">{story.title}</p>
            <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-amber-100/90">
              <span className="flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" />
                {story.era}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {story.location}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Book Volume Overview & Collapsible Table of Contents */}
      <section className="card-luxury rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
              فهرس المجلد والأبواب الكاملة
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {story.chapters.length} فصول وأبواب • {bookStats.totalPages} صفحة • {bookStats.totalParagraphs} فقرة سردية • {bookStats.totalEvidences} دليل موثّق
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTocOpen((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer"
            style={{ backgroundColor: 'var(--accent-emerald-soft)', color: 'var(--accent-emerald)' }}
          >
            <List className="w-3.5 h-3.5" />
            <span>{tocOpen ? 'إخفاء الفهرس' : 'عرض فهرس الأبواب'}</span>
            {tocOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {story.summary}
        </p>

        {tocOpen && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2">
            {story.chapters.map((chapter, index) => {
              const isCurrent = chapter.id === activeChapter?.id;
              const chPages = Math.max(1, Math.ceil(chapter.paragraphs.length / PARAGRAPHS_PER_PAGE));
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => {
                    goToChapterPage(chapter.id, 0);
                    setTocOpen(false);
                  }}
                  className="text-right rounded-xl p-3 cursor-pointer transition-all"
                  style={{
                    backgroundColor: isCurrent ? 'var(--accent-emerald-soft)' : 'var(--bg-elevated)',
                    border: isCurrent
                      ? '1.5px solid var(--accent-emerald)'
                      : '1px solid var(--border-subtle)'
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold" style={{ color: 'var(--accent-gold)' }}>
                      الفصل {index + 1} • {chapter.stage}
                    </span>
                    <span className="text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>
                      {chPages} صفحات
                    </span>
                  </div>
                  <div className="text-sm font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
                    {chapter.title}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Instant Typography, Theme & Book Mode Controls */}
      <div className="card-luxury rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {themeBtns.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onUpdateSettings({ theme: t.id })}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: settings.theme === t.id ? 'var(--accent-emerald)' : 'var(--bg-elevated)',
                color: settings.theme === t.id ? '#FFFFFF' : 'var(--text-secondary)'
              }}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}

          <span className="mx-1 h-4 w-px bg-black/10 dark:bg-white/10" />

          <button
            type="button"
            onClick={() => setReadingMode((m) => (m === 'book' ? 'scroll' : 'book'))}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-gold-soft)',
              color: 'var(--accent-gold)'
            }}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{readingMode === 'book' ? 'وضع الكتاب (صفحات)' : 'العرض المتتابع'}</span>
          </button>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>الخط:</span>
            <button
              type="button"
              onClick={() => onUpdateSettings({ fontSize: Math.max(16, settings.fontSize - 2) })}
              className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
              aria-label="تصغير الخط"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold w-6 text-center">{settings.fontSize}</span>
            <button
              type="button"
              onClick={() => onUpdateSettings({ fontSize: Math.min(28, settings.fontSize + 2) })}
              className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
              aria-label="تكبير الخط"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>السطور:</span>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ lineHeight: Math.max(1.7, Number((settings.lineHeight - 0.15).toFixed(2))) })
              }
              className="px-2 py-1 rounded-lg text-xs font-bold cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
            >
              أضيق
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ lineHeight: Math.min(2.5, Number((settings.lineHeight + 0.15).toFixed(2))) })
              }
              className="px-2 py-1 rounded-lg text-xs font-bold cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
            >
              أوسع
            </button>
          </div>
        </div>
      </div>

      {/* Chapter Quick Jump Pills */}
      {story.chapters.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {story.chapters.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => goToChapterPage(ch.id, 0)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: activeChapter?.id === ch.id ? 'var(--accent-navy)' : 'var(--bg-card)',
                color: activeChapter?.id === ch.id ? '#FFFFFF' : 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              {idx + 1}. {ch.title}
            </button>
          ))}
        </div>
      )}

      {/* Book Mode (Paginated Chapter Reader) vs Full Scroll Mode */}
      {readingMode === 'book' && activeChapter ? (
        <div ref={readerCardRef} className="space-y-4">
          {/* Overall Book Progress Bar */}
          <div className="card-subtle rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
              الفصل {activeChapterIndex + 1} من {story.chapters.length} • صفحة {safePageIndex + 1} من {totalChapterPages}
            </span>
            <div className="flex items-center gap-2 flex-1 max-w-xs">
              <div
                className="h-2 flex-1 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.round((bookStats.currentGlobalPage / Math.max(1, bookStats.totalPages)) * 100)}%`,
                    backgroundColor: 'var(--accent-emerald)'
                  }}
                />
              </div>
              <span className="text-[11px] font-extrabold" style={{ color: 'var(--accent-emerald)' }}>
                {bookStats.currentGlobalPage}/{bookStats.totalPages}
              </span>
            </div>
          </div>

          {/* Active Chapter Page Card */}
          <article id={`chapter-${activeChapter.id}`} className="card-luxury rounded-2xl p-5 sm:p-8 space-y-5">
            <div
              className="pb-3 border-b flex flex-wrap items-start justify-between gap-3"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <span
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-emerald-soft)', color: 'var(--accent-emerald)' }}
                >
                  الفصل {activeChapterIndex + 1} • {activeChapter.stage}
                </span>
                <h2 className="text-lg sm:text-2xl font-extrabold mt-1.5" style={{ color: 'var(--text-primary)' }}>
                  {activeChapter.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onPlayStory(story, activeChapter.id, safePageIndex * PARAGRAPHS_PER_PAGE)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-emerald-soft)', color: 'var(--accent-emerald)' }}
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>استماع من هنا</span>
              </button>
            </div>

            {renderChapterParagraphs(
              activeChapter,
              safePageIndex * PARAGRAPHS_PER_PAGE,
              (safePageIndex + 1) * PARAGRAPHS_PER_PAGE
            )}

            {/* Show chapter evidences on the last page of the chapter */}
            {safePageIndex === totalChapterPages - 1 && renderChapterEvidences(activeChapter)}

            {/* Page & Chapter Turning Bar */}
            <div
              className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <button
                type="button"
                disabled={isFirstPageOfBook}
                onClick={handlePrevPageOrChapter}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
              >
                <ChevronRight className="w-4 h-4" />
                <span>{safePageIndex > 0 ? 'الصفحة السابقة' : 'الفصل السابق'}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalChapterPages }).map((_, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    onClick={() => goToChapterPage(activeChapter.id, pIdx)}
                    className="w-8 h-8 rounded-lg text-xs font-extrabold cursor-pointer"
                    style={{
                      backgroundColor: pIdx === safePageIndex ? 'var(--accent-emerald)' : 'var(--bg-elevated)',
                      color: pIdx === safePageIndex ? '#FFFFFF' : 'var(--text-secondary)'
                    }}
                  >
                    {pIdx + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={isLastPageOfBook}
                onClick={handleNextPageOrChapter}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: isLastPageOfBook ? 'var(--bg-elevated)' : 'var(--accent-emerald)',
                  color: isLastPageOfBook ? 'var(--text-muted)' : '#FFFFFF'
                }}
              >
                <span>
                  {safePageIndex + 1 < totalChapterPages
                    ? 'الصفحة التالية'
                    : isLastPageOfBook
                    ? 'نهاية المجلد'
                    : 'الفصل التالي'}
                </span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      ) : (
        /* Full Scroll Mode */
        <div className="space-y-5">
          {story.chapters.map((ch, chIdx) => (
            <article key={ch.id} id={`chapter-${ch.id}`} className="card-luxury rounded-2xl p-5 sm:p-7 space-y-4">
              <div
                className="pb-3 border-b flex flex-wrap items-start justify-between gap-2"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div>
                  <span
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--accent-emerald-soft)', color: 'var(--accent-emerald)' }}
                  >
                    الفصل {chIdx + 1} • {ch.stage}
                  </span>
                  <h2 className="text-lg sm:text-2xl font-extrabold mt-1.5" style={{ color: 'var(--text-primary)' }}>
                    {ch.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onPlayStory(story, ch.id, 0)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-emerald-soft)', color: 'var(--accent-emerald)' }}
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span>استماع</span>
                </button>
              </div>

              {renderChapterParagraphs(ch, 0, ch.paragraphs.length)}
              {renderChapterEvidences(ch)}
            </article>
          ))}
        </div>
      )}

      {/* Lessons & Reflections */}
      <section className="card-luxury rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--accent-emerald)' }}>
            <Lightbulb className="w-5 h-5" />
            <span>الدروس والعِبر المستفادة</span>
          </h3>
        </div>

        <ul className="space-y-2.5">
          {story.lessons.map((lesson, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base">
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 text-white"
                style={{ backgroundColor: 'var(--accent-gold)' }}
              >
                {idx + 1}
              </span>
              <span className="leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {lesson}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Previous / Next Story Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        {prevStory ? (
          <button
            type="button"
            onClick={() => onSelectStory(prevStory.id)}
            className="card-subtle rounded-2xl p-4 flex items-center gap-3 text-right cursor-pointer hover:opacity-90"
          >
            <ChevronRight className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-emerald)' }} />
            <div className="min-w-0">
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>المجلد السابق</div>
              <div className="font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                {prevStory.name}
              </div>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextStory && (
          <button
            type="button"
            onClick={() => onSelectStory(nextStory.id)}
            className="card-subtle rounded-2xl p-4 flex items-center justify-between gap-3 text-right cursor-pointer hover:opacity-90"
          >
            <div className="min-w-0">
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>المجلد التالي</div>
              <div className="font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                {nextStory.name}
              </div>
            </div>
            <ChevronLeft className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-emerald)' }} />
          </button>
        )}
      </div>
    </div>
  );
};
