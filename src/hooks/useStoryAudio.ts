import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PluginListenerHandle } from '@capacitor/core';
import { StoryEntry } from '../types';
import {
  ArabicVoiceOption,
  NativeArabicTts,
  buildVoiceOptions,
  chunkArabicText,
  getStrictArabicBrowserVoices,
  isNativeCapacitorTtsAvailable,
  loadSavedVoiceId,
  queryNativeArabicVoices,
  resolveBrowserArabicVoice,
  saveVoiceId
} from '../utils/arabicNarration';

export interface NarrationSegment {
  storyId: string;
  chapterId: string;
  paragraphIndex: number;
  text: string;
  label: string;
  isIntro?: boolean;
}

export function useStoryAudio(speechRate: number) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentStory, setCurrentStory] = useState<StoryEntry | null>(null);
  const [activeSegment, setActiveSegment] = useState<NarrationSegment | null>(null);
  const [sleepMinutesLeft, setSleepMinutesLeft] = useState<number | null>(null);
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [selectedVoiceId, setSelectedVoiceIdState] = useState<string>(() => loadSavedVoiceId());
  const [systemVoices, setSystemVoices] = useState<{ name: string; lang: string }[]>([]);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [nativeAvailable, setNativeAvailable] = useState(false);

  const queueRef = useRef<NarrationSegment[]>([]);
  const indexRef = useRef(0);
  const chunkIndexRef = useRef(0);
  const chunksRef = useRef<string[]>([]);
  const rateRef = useRef(speechRate);
  const stoppedRef = useRef(true);
  const pausedRef = useRef(false);
  const sleepTimerRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const speakDelayTimerRef = useRef<number | null>(null);
  const watchdogTimerRef = useRef<number | null>(null);
  const fallbackEndsAtRef = useRef(0);
  const fallbackRemainingRef = useRef(0);
  const playbackGenerationRef = useRef(0);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const activeNativeUtteranceIdRef = useRef<string>('');
  const speakAtRef = useRef<(idx: number, chunkIdx?: number) => void>(() => {});

  const voiceOptions: ArabicVoiceOption[] = useMemo(
    () => buildVoiceOptions(systemVoices),
    [systemVoices]
  );

  const selectedVoice: ArabicVoiceOption = useMemo(() => {
    return (
      voiceOptions.find((v) => v.id === selectedVoiceId) ||
      voiceOptions[0]
    );
  }, [voiceOptions, selectedVoiceId]);

  const selectedVoiceRef = useRef<ArabicVoiceOption>(selectedVoice);
  selectedVoiceRef.current = selectedVoice;

  const clearAllTimers = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (speakDelayTimerRef.current !== null) {
      window.clearTimeout(speakDelayTimerRef.current);
      speakDelayTimerRef.current = null;
    }
    if (watchdogTimerRef.current !== null) {
      window.clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
  }, []);

  const clearSleepTimer = useCallback(() => {
    if (sleepTimerRef.current !== null) {
      window.clearInterval(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    setSleepMinutesLeft(null);
  }, []);

  const stopEngines = useCallback(() => {
    activeUtteranceRef.current = null;
    activeNativeUtteranceIdRef.current = '';
    if (isNativeCapacitorTtsAvailable()) {
      void NativeArabicTts.stop().catch(() => {});
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, []);

  const stop = useCallback(() => {
    playbackGenerationRef.current += 1;
    stoppedRef.current = true;
    pausedRef.current = false;
    clearAllTimers();
    fallbackRemainingRef.current = 0;
    stopEngines();
    setIsPlaying(false);
    setIsPaused(false);
    setActiveSegment(null);
    clearSleepTimer();
  }, [clearAllTimers, clearSleepTimer, stopEngines]);

  const finish = useCallback(() => {
    playbackGenerationRef.current += 1;
    stoppedRef.current = true;
    pausedRef.current = false;
    clearAllTimers();
    fallbackRemainingRef.current = 0;
    stopEngines();
    setIsPlaying(false);
    setIsPaused(false);
    clearSleepTimer();
  }, [clearAllTimers, clearSleepTimer, stopEngines]);

  // Discover native Android or browser Arabic voices (strictly ar* only)
  useEffect(() => {
    let mounted = true;

    if (isNativeCapacitorTtsAvailable()) {
      void queryNativeArabicVoices().then((res) => {
        if (!mounted) return;
        setNativeAvailable(res.available);
        if (res.voices.length > 0) {
          setSystemVoices(res.voices.map((v) => ({ name: v.name, lang: v.lang })));
        }
      });
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const refreshBrowserVoices = () => {
        if (!mounted) return;
        const arVoices = getStrictArabicBrowserVoices();
        if (!isNativeCapacitorTtsAvailable() || arVoices.length > 0) {
          setSystemVoices((prev) =>
            prev.length > 0 && isNativeCapacitorTtsAvailable()
              ? prev
              : arVoices.map((v) => ({ name: v.name, lang: v.lang }))
          );
        }
      };
      refreshBrowserVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshBrowserVoices);
      return () => {
        mounted = false;
        window.speechSynthesis.removeEventListener?.('voiceschanged', refreshBrowserVoices);
      };
    }

    return () => {
      mounted = false;
    };
  }, []);

  const scheduleFallbackChunk = useCallback(
    (segIdx: number, chunkIdx: number, generation: number, text: string) => {
      if (stoppedRef.current || pausedRef.current || playbackGenerationRef.current !== generation) return;
      const wordCount = Math.max(5, text.split(/\s+/).length);
      const effectiveRate = Math.max(0.55, rateRef.current * selectedVoiceRef.current.rateFactor);
      const delay = Math.max(2400, Math.round((wordCount * 410) / effectiveRate));
      fallbackRemainingRef.current = delay;
      fallbackEndsAtRef.current = Date.now() + delay;

      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
      fallbackTimerRef.current = window.setTimeout(() => {
        if (stoppedRef.current || pausedRef.current || playbackGenerationRef.current !== generation) return;
        fallbackTimerRef.current = null;
        fallbackRemainingRef.current = 0;
        const chunks = chunksRef.current;
        if (chunkIdx + 1 < chunks.length) {
          speakAtRef.current(segIdx, chunkIdx + 1);
        } else if (segIdx + 1 < queueRef.current.length) {
          speakAtRef.current(segIdx + 1, 0);
        } else {
          finish();
        }
      }, delay);
    },
    [finish]
  );

  const advanceAfterChunk = useCallback(
    (segIdx: number, chunkIdx: number, generation: number) => {
      if (stoppedRef.current || pausedRef.current || playbackGenerationRef.current !== generation) return;
      clearAllTimers();
      const chunks = chunksRef.current;
      if (chunkIdx + 1 < chunks.length) {
        speakAtRef.current(segIdx, chunkIdx + 1);
      } else if (segIdx + 1 < queueRef.current.length) {
        speakAtRef.current(segIdx + 1, 0);
      } else {
        finish();
      }
    },
    [clearAllTimers, finish]
  );

  // Native Capacitor TTS event listeners
  useEffect(() => {
    if (!isNativeCapacitorTtsAvailable()) return;
    const handles: PluginListenerHandle[] = [];
    let cancelled = false;

    const setup = async () => {
      const doneH = await NativeArabicTts.addListener('ttsDone', (data) => {
        if (stoppedRef.current || pausedRef.current) return;
        if (data.utteranceId && data.utteranceId === activeNativeUtteranceIdRef.current) {
          advanceAfterChunk(indexRef.current, chunkIndexRef.current, playbackGenerationRef.current);
        }
      });
      const errH = await NativeArabicTts.addListener('ttsError', (data) => {
        if (stoppedRef.current || pausedRef.current) return;
        if (data.utteranceId && data.utteranceId === activeNativeUtteranceIdRef.current) {
          const text = chunksRef.current[chunkIndexRef.current] || '';
          scheduleFallbackChunk(indexRef.current, chunkIndexRef.current, playbackGenerationRef.current, text);
        }
      });
      if (cancelled) {
        await doneH.remove();
        await errH.remove();
      } else {
        handles.push(doneH, errH);
      }
    };
    void setup();

    return () => {
      cancelled = true;
      for (const h of handles) {
        void h.remove();
      }
    };
  }, [advanceAfterChunk, scheduleFallbackChunk]);

  const speakAt = useCallback(
    (idx: number, chunkIdx = 0) => {
      const queue = queueRef.current;
      if (idx < 0 || idx >= queue.length) {
        finish();
        return;
      }

      clearAllTimers();
      const generation = playbackGenerationRef.current + 1;
      playbackGenerationRef.current = generation;
      stoppedRef.current = false;
      pausedRef.current = false;

      const seg = queue[idx];
      const chunks = chunkIdx === 0 || idx !== indexRef.current
        ? chunkArabicText(seg.text)
        : chunksRef.current;

      chunksRef.current = chunks.length > 0 ? chunks : [seg.text];
      indexRef.current = idx;
      chunkIndexRef.current = Math.min(chunkIdx, chunksRef.current.length - 1);

      setSegmentIndex(idx);
      setActiveSegment(seg);
      setIsPlaying(true);
      setIsPaused(false);

      const chunkText = chunksRef.current[chunkIndexRef.current];
      if (!chunkText) {
        advanceAfterChunk(idx, chunkIndexRef.current, generation);
        return;
      }

      const voiceOpt = selectedVoiceRef.current;
      const effectiveRate = Math.max(0.6, Math.min(1.9, rateRef.current * voiceOpt.rateFactor));

      const launchBrowserOrFallback = () => {
        if (stoppedRef.current || pausedRef.current || playbackGenerationRef.current !== generation) return;

        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
          setVoiceNotice('تعمل المتابعة المرئية التلقائية للنص العربي لعدم توفر محرك نطق في هذا المتصفح.');
          scheduleFallbackChunk(idx, chunkIndexRef.current, generation, chunkText);
          return;
        }

        const allVoices = window.speechSynthesis.getVoices();
        const arVoices = getStrictArabicBrowserVoices();

        // Strict No-English Guard: NEVER allow non-Arabic voice fallback
        if (allVoices.length > 0 && arVoices.length === 0) {
          setVoiceNotice(
            'تم حظر الصوت الإنجليزي تلقائياً لعدم توفر صوت عربي (ar-SA) على هذا الجهاز — تعمل المتابعة المرئية التلقائية.'
          );
          scheduleFallbackChunk(idx, chunkIndexRef.current, generation, chunkText);
          return;
        }

        setVoiceNotice(null);
        const utter = new SpeechSynthesisUtterance(chunkText);
        utter.lang = 'ar-SA';
        utter.rate = effectiveRate;
        utter.pitch = voiceOpt.pitch;

        const chosenVoice = resolveBrowserArabicVoice(voiceOpt, arVoices);
        if (chosenVoice) {
          utter.voice = chosenVoice;
          utter.lang = chosenVoice.lang || 'ar-SA';
        }

        activeUtteranceRef.current = utter;

        // Soft watchdog if Chromium drops onend
        const estWords = Math.max(5, chunkText.split(/\s+/).length);
        const watchdogMs = Math.max(9000, Math.round((estWords * 850) / effectiveRate) + 4500);
        watchdogTimerRef.current = window.setTimeout(() => {
          if (stoppedRef.current || pausedRef.current || playbackGenerationRef.current !== generation) return;
          activeUtteranceRef.current = null;
          advanceAfterChunk(idx, chunkIndexRef.current, generation);
        }, watchdogMs);

        utter.onend = () => {
          if (stoppedRef.current || pausedRef.current || playbackGenerationRef.current !== generation) return;
          activeUtteranceRef.current = null;
          advanceAfterChunk(idx, chunkIndexRef.current, generation);
        };

        utter.onerror = (ev) => {
          if (stoppedRef.current || pausedRef.current || playbackGenerationRef.current !== generation) return;
          if (ev.error === 'canceled' || ev.error === 'interrupted') return;
          activeUtteranceRef.current = null;
          if (watchdogTimerRef.current !== null) {
            window.clearTimeout(watchdogTimerRef.current);
            watchdogTimerRef.current = null;
          }
          scheduleFallbackChunk(idx, chunkIndexRef.current, generation, chunkText);
        };

        try {
          window.speechSynthesis.speak(utter);
        } catch {
          activeUtteranceRef.current = null;
          scheduleFallbackChunk(idx, chunkIndexRef.current, generation, chunkText);
        }
      };

      stopEngines();
      speakDelayTimerRef.current = window.setTimeout(() => {
        if (stoppedRef.current || pausedRef.current || playbackGenerationRef.current !== generation) return;

        if (isNativeCapacitorTtsAvailable() && nativeAvailable) {
          const uid = `qasas-${generation}-${idx}-${chunkIndexRef.current}`;
          activeNativeUtteranceIdRef.current = uid;
          setVoiceNotice(null);
          void NativeArabicTts.speak({
            text: chunkText,
            voiceName: voiceOpt.systemVoiceName,
            lang: voiceOpt.preferredLangs[0] || 'ar-SA',
            rate: effectiveRate,
            pitch: voiceOpt.pitch,
            utteranceId: uid
          }).catch(() => {
            if (stoppedRef.current || pausedRef.current || playbackGenerationRef.current !== generation) return;
            launchBrowserOrFallback();
          });
          return;
        }

        launchBrowserOrFallback();
      }, 65);
    },
    [advanceAfterChunk, clearAllTimers, finish, nativeAvailable, scheduleFallbackChunk, stopEngines]
  );

  speakAtRef.current = speakAt;

  // React to rate changes cleanly (now safely after speakAt is declared — no TDZ)
  useEffect(() => {
    const rateChanged = rateRef.current !== speechRate;
    rateRef.current = speechRate;
    if (rateChanged && isPlaying && !isPaused) {
      speakAt(indexRef.current, chunkIndexRef.current);
    }
  }, [isPaused, isPlaying, speakAt, speechRate]);

  const setSelectedVoiceId = useCallback(
    (voiceId: string) => {
      setSelectedVoiceIdState(voiceId);
      saveVoiceId(voiceId);
      const nextOpt = voiceOptions.find((v) => v.id === voiceId) || voiceOptions[0];
      selectedVoiceRef.current = nextOpt;
      if (isPlaying && !isPaused) {
        speakAt(indexRef.current, chunkIndexRef.current);
      }
    },
    [isPaused, isPlaying, speakAt, voiceOptions]
  );

  const buildQueue = (story: StoryEntry): NarrationSegment[] => {
    const segs: NarrationSegment[] = [];
    for (const ch of story.chapters) {
      ch.paragraphs.forEach((p, pIdx) => {
        segs.push({
          storyId: story.id,
          chapterId: ch.id,
          paragraphIndex: pIdx,
          text: pIdx === 0 ? `${ch.stage}: ${ch.title}. ${p}` : p,
          label: `${story.shortName} — ${ch.title}`
        });
      });
      ch.evidences.forEach((evidence) => {
        segs.push({
          storyId: story.id,
          chapterId: ch.id,
          paragraphIndex: Math.max(0, ch.paragraphs.length - 1),
          text: `${evidence.type === 'quran' ? 'قال الله تعالى' : 'وفي الحديث الشريف'}: ${evidence.text}، ${evidence.source}`,
          label: `${story.shortName} — ${ch.title}`
        });
      });
    }
    if (story.lessons.length > 0 && story.chapters.length > 0) {
      const lastCh = story.chapters[story.chapters.length - 1];
      segs.push({
        storyId: story.id,
        chapterId: lastCh.id,
        paragraphIndex: Math.max(0, lastCh.paragraphs.length - 1),
        text: `الدروس والعبر المستفادة من قصة ${story.shortName}: ${story.lessons.join('، ')}.`,
        label: `${story.shortName} — الدروس والعِبر`
      });
    }
    return segs;
  };

  const playStory = useCallback(
    (story: StoryEntry, chapterId?: string, paragraphIndex = 0) => {
      const queue = buildQueue(story);
      queueRef.current = queue;
      setCurrentStory(story);
      let startIdx = 0;
      if (chapterId) {
        const found = queue.findIndex(
          (s) => s.chapterId === chapterId && s.paragraphIndex === paragraphIndex
        );
        if (found >= 0) startIdx = found;
      }
      speakAt(startIdx, 0);
    },
    [speakAt]
  );

  const togglePlayPause = useCallback(() => {
    if (!currentStory) return;
    if (isPlaying && !isPaused) {
      pausedRef.current = true;
      playbackGenerationRef.current += 1;
      clearAllTimers();
      fallbackRemainingRef.current = Math.max(1500, fallbackEndsAtRef.current - Date.now());
      stopEngines();
      setIsPaused(true);
    } else if (isPaused) {
      pausedRef.current = false;
      setIsPaused(false);
      speakAt(indexRef.current, chunkIndexRef.current);
    } else {
      speakAt(indexRef.current, 0);
    }
  }, [clearAllTimers, currentStory, isPaused, isPlaying, speakAt, stopEngines]);

  const nextSegment = useCallback(() => {
    if (indexRef.current + 1 < queueRef.current.length) {
      speakAt(indexRef.current + 1, 0);
    }
  }, [speakAt]);

  const prevSegment = useCallback(() => {
    if (indexRef.current > 0) {
      speakAt(indexRef.current - 1, 0);
    }
  }, [speakAt]);

  const restartStory = useCallback(
    (story?: StoryEntry) => {
      const targetStory = story ?? currentStory;
      if (!targetStory) return;
      playStory(targetStory);
    },
    [currentStory, playStory]
  );

  const restartCurrentSegment = useCallback(() => {
    if (!currentStory) return;
    speakAt(indexRef.current, 0);
  }, [currentStory, speakAt]);

  const setSleepTimer = useCallback(
    (minutes: number | null) => {
      clearSleepTimer();
      if (!minutes) return;
      let remaining = minutes;
      setSleepMinutesLeft(remaining);
      sleepTimerRef.current = window.setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          stop();
        } else {
          setSleepMinutesLeft(remaining);
        }
      }, 60000);
    },
    [clearSleepTimer, stop]
  );

  useEffect(() => {
    return () => {
      playbackGenerationRef.current += 1;
      stoppedRef.current = true;
      stopEngines();
      if (sleepTimerRef.current !== null) window.clearInterval(sleepTimerRef.current);
      clearAllTimers();
    };
  }, [clearAllTimers, stopEngines]);

  return {
    isPlaying,
    isPaused,
    currentStory,
    activeSegment,
    segmentIndex,
    totalSegments: queueRef.current.length,
    sleepMinutesLeft,
    voiceOptions,
    selectedVoiceId,
    selectedVoice,
    voiceNotice,
    setSelectedVoiceId,
    playStory,
    togglePlayPause,
    nextSegment,
    prevSegment,
    restartStory,
    restartCurrentSegment,
    stop,
    setSleepTimer
  };
}
