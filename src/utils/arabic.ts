/**
 * Remove Arabic diacritics (tashkeel) and normalize letter forms
 * for fast, accurate diacritic-insensitive Arabic search.
 */
export function normalizeArabic(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // tashkeel & Quranic marks
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\u0640/g, '') // tatweel
    .toLowerCase()
    .trim();
}

export function estimateReadingMinutes(paragraphsCount: number): number {
  return Math.max(2, Math.round(paragraphsCount * 0.7));
}
