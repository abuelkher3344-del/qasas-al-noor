import { Capacitor, registerPlugin } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';

export interface ArabicVoiceOption {
  id: string;
  label: string;
  description: string;
  pitch: number;
  rateFactor: number;
  preferredLangs: string[];
  systemVoiceName?: string;
}

export interface NativeArabicVoiceInfo {
  name: string;
  lang: string;
  networkRequired?: boolean;
}

interface ArabicTtsNativePlugin {
  getArabicVoices(): Promise<{ available: boolean; voices: NativeArabicVoiceInfo[] }>;
  speak(options: {
    text: string;
    voiceName?: string;
    lang?: string;
    rate?: number;
    pitch?: number;
    utteranceId: string;
  }): Promise<{ utteranceId: string }>;
  stop(): Promise<void>;
  addListener(
    eventName: 'ttsStart' | 'ttsDone' | 'ttsError',
    listenerFunc: (data: { utteranceId: string; error?: string }) => void
  ): Promise<PluginListenerHandle>;
}

const NativeArabicTts = registerPlugin<ArabicTtsNativePlugin>('ArabicTts');

export const CURATED_ARABIC_VOICES: ArabicVoiceOption[] = [
  {
    id: 'classic',
    label: 'الراوي الفصيح',
    description: 'نبرة عربية فصيحة متزنة للسير والقصص',
    pitch: 0.98,
    rateFactor: 1.0,
    preferredLangs: ['ar-sa', 'ar-001', 'ar-ae', 'ar']
  },
  {
    id: 'epic',
    label: 'الراوي الملحمي',
    description: 'نبرة عميقة وقورة للملاحم والمواقف الكبرى',
    pitch: 0.84,
    rateFactor: 0.94,
    preferredLangs: ['ar-sa', 'ar-sy', 'ar-jo', 'ar']
  },
  {
    id: 'calm',
    label: 'الراوي الهادئ',
    description: 'سرد تأملي مريح ودافئ للقراءة الطويلة',
    pitch: 1.08,
    rateFactor: 0.90,
    preferredLangs: ['ar-eg', 'ar-lb', 'ar-sa', 'ar']
  },
  {
    id: 'vivid',
    label: 'الراوي القصصي',
    description: 'أداء معبّر حيوي يبرز تسلسل الأحداث',
    pitch: 1.14,
    rateFactor: 1.05,
    preferredLangs: ['ar-eg', 'ar-sa', 'ar-ae', 'ar']
  }
];

export const VOICE_STORAGE_KEY = 'qasas_noor_voice_id_v1';

export function loadSavedVoiceId(): string {
  try {
    return localStorage.getItem(VOICE_STORAGE_KEY) || 'classic';
  } catch {
    return 'classic';
  }
}

export function saveVoiceId(id: string): void {
  try {
    localStorage.setItem(VOICE_STORAGE_KEY, id);
  } catch {
    // ignore storage errors
  }
}

export function sanitizeArabicNarrationText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\([^)]*[A-Za-z][^)]*\)/g, ' ')
    .replace(/\[[^\]]*[A-Za-z][^\]]*\]/g, ' ')
    .replace(/[A-Za-z]+/g, ' ')
    .replace(/ﷺ/g, ' صلى الله عليه وسلم ')
    .replace(/رضي الله عنه/g, ' رضي الله عنه ')
    .replace(/عليه السلام/g, ' عليه السلام ')
    .replace(/ق\s*\.\s*م/g, ' قبل الميلاد ')
    .replace(/(\d+)\s*هـ/g, '$1 للهجرة ')
    .replace(/(\d+)\s*م(?=\s|$|[،.])/g, '$1 ميلادية ')
    .replace(/[﴿﴾«»""]/g, ' ')
    .replace(/[•|✓—–]/g, '، ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function chunkArabicText(raw: string, maxChars = 170): string[] {
  const clean = sanitizeArabicNarrationText(raw);
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const sentenceParts = clean
    .split(/(?<=[.!؟؛\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = '';

  const pushPiece = (piece: string) => {
    if (piece.length <= maxChars) {
      if (buffer && buffer.length + 1 + piece.length <= maxChars) {
        buffer = `${buffer} ${piece}`;
      } else {
        if (buffer) chunks.push(buffer);
        buffer = piece;
      }
      return;
    }

    const subParts = piece
      .split(/(?<=[،:])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const sub of subParts) {
      if (sub.length <= maxChars) {
        if (buffer && buffer.length + 1 + sub.length <= maxChars) {
          buffer = `${buffer} ${sub}`;
        } else {
          if (buffer) chunks.push(buffer);
          buffer = sub;
        }
      } else {
        const words = sub.split(/\s+/);
        for (const w of words) {
          if (!buffer) {
            buffer = w;
          } else if (buffer.length + 1 + w.length <= maxChars) {
            buffer = `${buffer} ${w}`;
          } else {
            chunks.push(buffer);
            buffer = w;
          }
        }
      }
    }
  };

  for (const part of sentenceParts) {
    pushPiece(part);
  }
  if (buffer) chunks.push(buffer);

  return chunks.length > 0 ? chunks : [clean];
}

export function getStrictArabicBrowserVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => /^ar([-_]|$)/i.test(v.lang) || /arabic|عرب/i.test(v.name));
}

export function buildVoiceOptions(
  systemVoices: { name: string; lang: string }[]
): ArabicVoiceOption[] {
  const curated = CURATED_ARABIC_VOICES.map((preset, idx) => {
    if (systemVoices.length > 1) {
      const alt = systemVoices[idx % systemVoices.length];
      return {
        ...preset,
        systemVoiceName: alt?.name
      };
    }
    if (systemVoices.length === 1) {
      return {
        ...preset,
        systemVoiceName: systemVoices[0].name
      };
    }
    return preset;
  });

  const extraSystem: ArabicVoiceOption[] = systemVoices.map((sv, i) => ({
    id: `sys:${sv.name}`,
    label: `صوت الجهاز ${i + 1} (${sv.lang})`,
    description: sv.name,
    pitch: 1.0,
    rateFactor: 1.0,
    preferredLangs: [sv.lang.toLowerCase(), 'ar-sa', 'ar'],
    systemVoiceName: sv.name
  }));

  return [...curated, ...extraSystem];
}

export function resolveBrowserArabicVoice(
  option: ArabicVoiceOption,
  arabicVoices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (!arabicVoices.length) return null;
  if (option.systemVoiceName) {
    const exact = arabicVoices.find((v) => v.name === option.systemVoiceName);
    if (exact) return exact;
  }
  for (const pref of option.preferredLangs) {
    const match = arabicVoices.find((v) => v.lang.toLowerCase().startsWith(pref));
    if (match) return match;
  }
  return arabicVoices[0];
}

export function isNativeCapacitorTtsAvailable(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function queryNativeArabicVoices(): Promise<{
  available: boolean;
  voices: NativeArabicVoiceInfo[];
}> {
  if (!isNativeCapacitorTtsAvailable()) {
    return { available: false, voices: [] };
  }
  try {
    return await NativeArabicTts.getArabicVoices();
  } catch {
    return { available: false, voices: [] };
  }
}

export { NativeArabicTts };
