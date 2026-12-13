import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Lightbulb,
  MapPin,
  Minus,
  Plus,
  Sun,
  Moon,
  ScrollText
} from 'lucide-react';
import { ReaderSettings, StoryEntry, ThemeMode } from '../types';
import { NarrationSegment } from '../hooks/useStoryAudio';
import { ArabicVoiceOption } from '../utils/arabicNarration';
import { StoryIconSVG } from './IslamicIcons';

interface StoryReaderViewProps {
  story: StoryEntry;
  settings: ReaderSettings;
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
  isFavorite,
  isOffline,
  activeSegment,
  prevStory,
  nextStory,
  onBack,
  onSelectStory,
  onToggleFavorite,
  onToggleOffline,
  onUpdateSettings,
  onSaveProgress
}) => {
  const [activeChapterId, setActiveChapterId] = useState(story.chapters[0]?.id ?? '');

  useEffect(() => {
    setActiveChapterId(story.chapters[0]?.id ?? '');
    onSaveProgress(story.id, story.chapters[0]?.id ?? '', 0);
  }, [story.id]);

  // Smooth scroll to active TTS paragraph
  useEffect(() => {
    if (activeSegment && activeSegment.storyId === story.id) {
      setActiveChapterId(activeSegment.chapterId);
      const el = document.getElementById(`para-${activeSegment.chapterId}-${activeSegment.paragraphIndex}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [activeSegment, story.id]);

  const themeBtns: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: 'مضيء', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'sepia', label: 'مخطوطة', icon: <ScrollText className="w-3.5 h-3.5" /> },
    { id: 'night', label: 'ليلي', icon: <Moon className="w-3.5 h-3.5" /> }
  ];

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

      {/* Hero Story Header */}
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
              {story.subCategory}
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

      {/* Full Story Reading Map */}
      <section className="card-luxury rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
              القصة كاملة من البداية إلى النهاية
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {story.chapters.length} مراحل • {story.chapters.reduce((count, chapter) => count + chapter.paragraphs.length, 0)} فقرة سردية • {story.chapters.reduce((count, chapter) => count + chapter.evidences.length, 0)} دليل موثّق
            </p>
          </div>
          <span
            className="px-3 py-1 rounded-full text-xs font-extrabold"
            style={{ backgroundColor: 'var(--accent-emerald-soft)', color: 'var(--accent-emerald)' }}
          >
            قراءة متتابعة وموثّقة
          </span>
        </div>

        <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {story.summary}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {story.chapters.map((chapter, index) => (
            <button
              key={chapter.id}
              type="button"
              onClick={() => {
                setActiveChapterId(chapter.id);
                document.getElementById(`chapter-${chapter.id}`)?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-right rounded-xl p-3 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="text-[11px] font-extrabold" style={{ color: 'var(--accent-gold)' }}>
                المرحلة {index + 1} • {chapter.stage}
              </div>
              <div className="text-sm font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
                {chapter.title}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Instant Typography & Theme Controls */}
      <div className="card-luxury rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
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
              onClick={() => {
                setActiveChapterId(ch.id);
                document.getElementById(`chapter-${ch.id}`)?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: activeChapterId === ch.id ? 'var(--accent-navy)' : 'var(--bg-card)',
                color: activeChapterId === ch.id ? '#FFFFFF' : 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              {idx + 1}. {ch.stage}: {ch.title}
            </button>
          ))}
        </div>
      )}

      {/* Chapters Content + Evidence Cards */}
      <div className="space-y-5">
        {story.chapters.map((ch, chIdx) => (
          <article key={ch.id} id={`chapter-${ch.id}`} className="card-luxury rounded-2xl p-5 sm:p-7 space-y-4">
            <div className="pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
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
            </div>

            <div className="space-y-4">
              {ch.paragraphs.map((para, pIdx) => {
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

            {/* Concise Single-Line Evidence Quotes */}
            {ch.evidences.length > 0 && (
              <div className="pt-2 space-y-1.5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                {ch.evidences.map((ev, evIdx) => {
                  const isQuran = ev.type === 'quran';
                  return (
                    <p
                      key={evIdx}
                      className={isQuran ? 'font-quran text-sm sm:text-base leading-relaxed' : 'font-story text-sm sm:text-base leading-relaxed'}
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <span className="font-bold" style={{ color: isQuran ? 'var(--accent-emerald)' : 'var(--accent-gold)' }}>
                        {isQuran ? '﴿' : '«'}
                      </span>
                      {ev.text}
                      <span className="font-bold" style={{ color: isQuran ? 'var(--accent-emerald)' : 'var(--accent-gold)' }}>
                        {isQuran ? '﴾' : '»'}
                      </span>{' '}
                      <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                        ({ev.source})
                      </span>
                    </p>
                  );
                })}
              </div>
            )}
          </article>
        ))}
      </div>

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
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>القصة السابقة</div>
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
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>القصة التالية</div>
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
