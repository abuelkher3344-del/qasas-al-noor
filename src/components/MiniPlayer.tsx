import React, { useState } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  Moon,
  Gauge,
  Volume2,
  Mic
} from 'lucide-react';
import { StoryEntry } from '../types';
import { NarrationSegment } from '../hooks/useStoryAudio';
import { ArabicVoiceOption } from '../utils/arabicNarration';

interface MiniPlayerProps {
  currentStory: StoryEntry | null;
  activeSegment: NarrationSegment | null;
  isPlaying: boolean;
  isPaused: boolean;
  segmentIndex: number;
  totalSegments: number;
  speechRate: number;
  sleepMinutesLeft: number | null;
  voiceOptions: ArabicVoiceOption[];
  selectedVoiceId: string;
  voiceNotice: string | null;
  onSelectVoice: (voiceId: string) => void;
  onTogglePlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onStop: () => void;
  onRestartStory: () => void;
  onChangeRate: (rate: number) => void;
  onSetSleepTimer: (mins: number | null) => void;
  onOpenStory: (storyId: string) => void;
}

const RATES = [0.75, 1, 1.25, 1.5, 1.75];
const SLEEP_OPTIONS = [null, 5, 15, 30, 45];

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  currentStory,
  activeSegment,
  isPlaying,
  isPaused,
  segmentIndex,
  totalSegments,
  speechRate,
  sleepMinutesLeft,
  voiceOptions,
  selectedVoiceId,
  voiceNotice,
  onSelectVoice,
  onTogglePlayPause,
  onNext,
  onPrev,
  onStop,
  onRestartStory,
  onChangeRate,
  onSetSleepTimer,
  onOpenStory
}) => {
  const [showSleepMenu, setShowSleepMenu] = useState(false);
  const [showVoiceMenu, setShowVoiceMenu] = useState(false);

  if (!currentStory || !activeSegment) return null;

  const currentVoice = voiceOptions.find((v) => v.id === selectedVoiceId) || voiceOptions[0];
  const progressPct = totalSegments > 0 ? Math.round(((segmentIndex + 1) / totalSegments) * 100) : 0;

  const cycleRate = () => {
    const idx = RATES.indexOf(speechRate);
    const next = RATES[(idx + 1) % RATES.length];
    onChangeRate(next);
  };

  return (
    <div
      className="fixed bottom-[64px] lg:bottom-4 left-3 right-3 lg:right-[292px] lg:left-6 z-40 rounded-2xl card-luxury px-3 py-2.5 shadow-md space-y-2"
      style={{ backgroundColor: 'var(--bg-card)' }}
      role="region"
      aria-label="المشغل الصوتي القصصي"
    >
      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent-emerald)' }}
        />
      </div>

      {voiceNotice && (
        <div
          className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
          style={{ backgroundColor: 'var(--accent-gold-soft)', color: 'var(--accent-gold)' }}
        >
          {voiceNotice}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 flex-wrap">
        {/* Story Info */}
        <button
          type="button"
          onClick={() => onOpenStory(currentStory.id)}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-right cursor-pointer"
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
            style={{ backgroundColor: 'var(--accent-emerald)' }}
          >
            <Volume2 className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
              {activeSegment.label}
            </div>
            <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
              فقرة {segmentIndex + 1} من {totalSegments} ({progressPct}%) • {currentVoice?.label || 'صوت عربي'}
              {sleepMinutesLeft ? ` • النوم: ${sleepMinutesLeft} د` : ''}
            </div>
          </div>
        </button>

        {/* Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            title="الفقرة السابقة"
            className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlayPause}
            title={isPlaying && !isPaused ? 'إيقاف مؤقت' : 'استئناف'}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent-emerald)' }}
          >
            {isPlaying && !isPaused ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onNext}
            title="الفقرة التالية"
            className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onRestartStory}
            title="إعادة القصة من البداية"
            aria-label="إعادة القصة من البداية"
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Voice / Narrator Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowVoiceMenu((v) => !v);
                setShowSleepMenu(false);
              }}
              title="اختيار صوت القارئ العربي"
              className="px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-gold-soft)', color: 'var(--accent-gold)' }}
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{currentVoice?.label || 'الصوت'}</span>
            </button>
            {showVoiceMenu && (
              <div
                className="absolute bottom-11 left-0 w-64 max-h-72 overflow-y-auto rounded-xl card-luxury p-2 shadow-lg z-50 space-y-1"
                style={{ backgroundColor: 'var(--bg-card)' }}
              >
                <div className="text-[11px] font-extrabold px-2 py-1" style={{ color: 'var(--accent-emerald)' }}>
                  اختر صوت الراوي العربي
                </div>
                {voiceOptions.map((voice) => {
                  const active = voice.id === selectedVoiceId;
                  return (
                    <button
                      key={voice.id}
                      type="button"
                      onClick={() => {
                        onSelectVoice(voice.id);
                        setShowVoiceMenu(false);
                      }}
                      className="w-full text-right px-2.5 py-2 rounded-lg cursor-pointer hover:opacity-85"
                      style={{
                        backgroundColor: active ? 'var(--accent-emerald-soft)' : 'transparent',
                        color: 'var(--text-primary)'
                      }}
                    >
                      <div className="text-xs font-extrabold">{voice.label}</div>
                      <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {voice.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={cycleRate}
            title="تغيير سرعة السرد"
            className="px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent-navy)' }}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>{speechRate}x</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowSleepMenu((v) => !v);
                setShowVoiceMenu(false);
              }}
              title="مؤقت النوم"
              className="p-1.5 rounded-lg cursor-pointer"
              style={{
                backgroundColor: sleepMinutesLeft ? 'var(--accent-gold-soft)' : 'var(--bg-elevated)',
                color: sleepMinutesLeft ? 'var(--accent-gold)' : 'var(--text-secondary)'
              }}
            >
              <Moon className="w-4 h-4" />
            </button>
            {showSleepMenu && (
              <div
                className="absolute bottom-11 left-0 w-36 rounded-xl card-luxury p-1.5 shadow-lg z-50"
                style={{ backgroundColor: 'var(--bg-card)' }}
              >
                <div className="text-[11px] font-bold px-2 py-1" style={{ color: 'var(--text-muted)' }}>
                  مؤقت النوم
                </div>
                {SLEEP_OPTIONS.map((opt) => (
                  <button
                    key={String(opt)}
                    type="button"
                    onClick={() => {
                      onSetSleepTimer(opt);
                      setShowSleepMenu(false);
                    }}
                    className="w-full text-right text-xs px-2.5 py-1.5 rounded-lg cursor-pointer hover:opacity-80"
                    style={{
                      backgroundColor: sleepMinutesLeft === opt ? 'var(--accent-emerald-soft)' : 'transparent',
                      color: 'var(--text-primary)'
                    }}
                  >
                    {opt === null ? 'إيقاف المؤقت' : `${opt} دقيقة`}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onStop}
            title="إغلاق المشغل"
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <Square className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
