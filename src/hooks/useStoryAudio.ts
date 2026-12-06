import { useCallback, useEffect, useRef, useState } from 'react';
import { StoryEntry } from '../types';

export interface NarrationSegment {
  storyId: string;
  chapterId: string;
  paragraphIndex: number;
  text: string;
  label: string;
}

export function useStoryAudio(speechRate: number) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentStory, setCurrentStory] = useState<StoryEntry | null>(null);
  const [activeSegment, setActiveSegment] = useState<NarrationSegment | null>(null);
  const [sleepMinutesLeft, setSleepMinutesLeft] = useState<number | null>(null);
  const [segmentIndex, setSegmentIndex] = useState(0);

  const queueRef = useRef<NarrationSegment[]>([]);
  const indexRef = useRef(0);
  const rateRef = useRef(speechRate);
  const stoppedRef = useRef(true);
  const sleepTimerRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    rateRef.current = speechRate;
  }, [speechRate]);

  const clearSleepTimer = useCallback(() => {
    if (sleepTimerRef.current !== null) {
      window.clearInterval(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    setSleepMinutesLeft(null);
  }, []);

  const stop = useCallback(() => {
    stoppedRef.current = true;
    clearFallbackTimer();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
    setActiveSegment(null);
    clearSleepTimer();
  }, [clearFallbackTimer, clearSleepTimer]);

  const pickArabicVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang.toLowerCase() === 'ar-sa') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ||
      null
    );
  }, []);

  const speakAt = useCallback(
    (idx: number) => {
      const queue = queueRef.current;
      if (idx < 0 || idx >= queue.length) {
        stop();
        return;
      }

      clearFallbackTimer();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      stoppedRef.current = false;
      indexRef.current = idx;
      setSegmentIndex(idx);
      const seg = queue[idx];
      setActiveSegment(seg);
      setIsPlaying(true);
      setIsPaused(false);

      const startFollowAlongFallback = () => {
        if (stoppedRef.current) return;
        const wordCount = Math.max(8, seg.text.split(/\s+/).length);
        const ms = Math.round((wordCount * 420) / Math.max(0.5, rateRef.current));
        fallbackTimerRef.current = window.setTimeout(() => {
          if (!stoppedRef.current) {
            speakAt(idx + 1);
          }
        }, ms);
      };

      if (!('speechSynthesis' in window)) {
        startFollowAlongFallback();
        return;
      }

      const utter = new SpeechSynthesisUtterance(seg.text);
      utter.lang = 'ar-SA';
      utter.rate = rateRef.current;
      utter.pitch = 0.98;
      const arVoice = pickArabicVoice();
      if (arVoice) utter.voice = arVoice;

      utter.onend = () => {
        if (!stoppedRef.current) {
          speakAt(idx + 1);
        }
      };

      utter.onerror = () => {
        // Keep follow-along mini player active with smooth auto-reading fallback
        startFollowAlongFallback();
      };

      try {
        window.speechSynthesis.speak(utter);
      } catch {
        startFollowAlongFallback();
      }
    },
    [clearFallbackTimer, pickArabicVoice, stop]
  );

  const buildQueue = (story: StoryEntry): NarrationSegment[] => {
    const segs: NarrationSegment[] = [];
    for (const ch of story.chapters) {
      ch.paragraphs.forEach((p, pIdx) => {
        segs.push({
          storyId: story.id,
          chapterId: ch.id,
          paragraphIndex: pIdx,
          text: p,
          label: `${story.shortName} — ${ch.title}`
        });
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
      speakAt(startIdx);
    },
    [speakAt]
  );

  const togglePlayPause = useCallback(() => {
    if (!('speechSynthesis' in window)) return;
    if (!currentStory) return;
    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    } else if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      speakAt(indexRef.current);
    }
  }, [currentStory, isPaused, isPlaying, speakAt]);

  const nextSegment = useCallback(() => {
    if (indexRef.current + 1 < queueRef.current.length) {
      speakAt(indexRef.current + 1);
    }
  }, [speakAt]);

  const prevSegment = useCallback(() => {
    if (indexRef.current > 0) {
      speakAt(indexRef.current - 1);
    }
  }, [speakAt]);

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
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (sleepTimerRef.current !== null) window.clearInterval(sleepTimerRef.current);
    };
  }, []);

  return {
    isPlaying,
    isPaused,
    currentStory,
    activeSegment,
    segmentIndex,
    totalSegments: queueRef.current.length,
    sleepMinutesLeft,
    playStory,
    togglePlayPause,
    nextSegment,
    prevSegment,
    stop,
    setSleepTimer
  };
}
