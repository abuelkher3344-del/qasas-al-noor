import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Headphones,
  Lightbulb,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  Sparkles,
  Sun,
  Moon,
  ScrollText,
  HelpCircle,
  Check,
  X
} from 'lucide-react';
import { ReaderSettings, StoryEntry, ThemeMode } from '../types';
import { NarrationSegment } from '../hooks/useStoryAudio';
import { ArabicVoiceOption } from '../utils/arabicNarration';
import { StoryIconSVG } from './IslamicIcons';
import { shareQuoteCard } from '../utils/shareCard';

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
  voiceOptions,
  selectedVoiceId,
  onSelectVoice,
  prevStory,
  nextStory,
  onBack,
  onSelectStory,
  onToggleFavorite,
  onToggleOffline,
  onPlayStory,
  onRestartStory,
  onUpdateSettings,
  onSaveProgress
}) => {
  const [activeChapterId, setActiveChapterId] = useState(story.chapters[0]?.id ?? '');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [sharingStatus, setSharingStatus] = useState<string | null>(null);

  useEffect(() => {
    setActiveChapterId(story.chapters[0]?.id ?? '');
    setQuizAnswers({});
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

  const handleShare = async (params: {
    badge: string;
    title: string;
    body: string;
    source: string;
    isQuran?: boolean;
  }) => {
    setSharingStatus('جاري تجهيز البطاقة الفخمة...');
    await shareQuoteCard(params);
    setSharingStatus('تم تجهيز بطاقة المشاركة بنجاح ✓');
    setTimeout(() => setSharingStatus(null), 2600);
  };

  const correctCount = story.quiz.reduce(
    (acc, q, idx) => (quizAnswers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const themeBtns: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: 'مضيء', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'sepia', label: 'مخطوطة', icon: <ScrollText className="w-3.5 h-3.5" /> },
    { id: 'night', label: 'ليلي', icon: <Moon className="w-3.5 h-3.5" /> }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 pb-36 pt-3 space-y-5">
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
            onClick={() => onPlayStory(story)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent-emerald)' }}
          >
            <Headphones className="w-4 h-4" />
            <span>استمع للقصة كاملة</span>
          </button>

          <select
            aria-label="صوت الراوي العربي"
            value={selectedVoiceId}
            onChange={(e) => onSelectVoice(e.target.value)}
            className="px-2.5 py-2 rounded-xl text-xs font-bold card-subtle cursor-pointer outline-none"
            style={{ color: 'var(--text-primary)', backgroundColor: 'var(--bg-card)' }}
          >
            {voiceOptions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onRestartStory(story)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold card-subtle cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة من البداية</span>
          </button>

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

      {sharingStatus && (
        <div
          className="rounded-xl px-4 py-2.5 text-sm font-bold text-center text-white"
          style={{ backgroundColor: 'var(--accent-emerald)' }}
        >
          {sharingStatus}
        </div>
      )}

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
            قراءة متتابعة ومسموعة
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
            <div className="flex items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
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
                className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-gold-soft)', color: 'var(--accent-gold)' }}
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>اسمع الفصل</span>
              </button>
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
                    onClick={() => onPlayStory(story, ch.id, pIdx)}
                    title="اضغط للاستماع من هذه الفقرة"
                    className="font-story rounded-xl px-3 py-2 cursor-pointer transition-colors"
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

            {/* Embedded Evidence Cards */}
            {ch.evidences.length > 0 && (
              <div className="space-y-3 pt-2">
                {ch.evidences.map((ev, evIdx) => {
                  const isQuran = ev.type === 'quran';
                  return (
                    <div
                      key={evIdx}
                      className="rounded-2xl p-4 sm:p-5 space-y-2.5"
                      style={{
                        backgroundColor: isQuran ? 'var(--accent-emerald-soft)' : 'var(--accent-gold-soft)',
                        border: `1.5px solid ${isQuran ? 'var(--accent-emerald)' : 'var(--accent-gold)'}`
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-extrabold flex items-center gap-1.5"
                          style={{ color: isQuran ? 'var(--accent-emerald)' : 'var(--accent-gold)' }}
                        >
                          <Sparkles className="w-4 h-4" />
                          {isQuran ? 'دليل قرآني موثّق' : 'دليل نبوي شريف'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleShare({
                              badge: isQuran ? 'دليل قرآني من موسوعة قصص النور' : 'حديث شريف من موسوعة قصص النور',
                              title: story.name,
                              body: ev.text,
                              source: ev.source,
                              isQuran
                            })
                          }
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                          style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>مشاركة كبطاقة</span>
                        </button>
                      </div>

                      <p
                        className={isQuran ? 'font-quran text-center' : 'font-story'}
                        style={{
                          fontSize: `${Math.min(28, settings.fontSize + (isQuran ? 3 : 0))}px`,
                          color: 'var(--text-primary)'
                        }}
                      >
                        {isQuran ? `﴿ ${ev.text} ﴾` : ev.text}
                      </p>

                      <div className="text-xs font-bold text-left" style={{ color: 'var(--text-secondary)' }}>
                        — {ev.source}
                      </div>
                    </div>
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
          <button
            type="button"
            onClick={() =>
              handleShare({
                badge: 'دروس وعِبر من موسوعة قصص النور',
                title: story.name,
                body: story.lessons.join(' • '),
                source: story.title
              })
            }
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>مشاركة العبر</span>
          </button>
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

      {/* Interactive 3-Question Quiz */}
      <section className="card-luxury rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--accent-navy)' }}>
            <HelpCircle className="w-5 h-5" />
            <span>اختبر معلوماتك ({story.quiz.length} أسئلة)</span>
          </h3>
          {Object.keys(quizAnswers).length === story.quiz.length && (
            <span
              className="px-3 py-1 rounded-full text-xs font-extrabold text-white"
              style={{ backgroundColor: 'var(--accent-emerald)' }}
            >
              نتيجتك: {correctCount} / {story.quiz.length}
            </span>
          )}
        </div>

        <div className="space-y-4">
          {story.quiz.map((q, qIdx) => {
            const chosen = quizAnswers[qIdx];
            const isAnswered = chosen !== undefined;
            return (
              <div
                key={qIdx}
                className="rounded-xl p-4 space-y-2.5"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <div className="font-bold text-sm sm:text-base" style={{ color: 'var(--text-primary)' }}>
                  {qIdx + 1}. {q.question}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let bg = 'var(--bg-card)';
                    let border = 'var(--border-subtle)';
                    if (isAnswered) {
                      if (isCorrect) {
                        bg = 'var(--accent-emerald-soft)';
                        border = 'var(--accent-emerald)';
                      } else if (isSelected && !isCorrect) {
                        bg = '#FEE2E2';
                        border = '#DC2626';
                      }
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                        className="text-right px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 cursor-pointer"
                        style={{
                          backgroundColor: bg,
                          border: `1.5px solid ${border}`,
                          color: isSelected && !isCorrect ? '#991B1B' : 'var(--text-primary)'
                        }}
                      >
                        <span>{opt}</span>
                        {isAnswered && isCorrect && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {isAnswered && isSelected && !isCorrect && <X className="w-4 h-4 text-red-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {isAnswered && (
                  <div className="text-xs font-semibold pt-1" style={{ color: 'var(--accent-emerald)' }}>
                    التوضيح: {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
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
