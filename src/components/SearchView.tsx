import React, { useMemo, useState } from 'react';
import { Search, Sparkles, BookOpen, ScrollText, Users, X } from 'lucide-react';
import { ALL_STORIES } from '../data';
import { normalizeArabic } from '../utils/arabic';

interface SearchViewProps {
  onOpenStory: (storyId: string) => void;
}

const QUICK_TAGS = ['موسى', 'إبراهيم', 'البحر', 'الكعبة', 'عمر بن الخطاب', 'خديجة', 'خالد', 'القادسية', 'زمزم', 'أويس'];

export const SearchView: React.FC<SearchViewProps> = ({ onOpenStory }) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = normalizeArabic(query);
    if (!q) return null;

    const people: { storyId: string; name: string; title: string; subCategory: string }[] = [];
    const verses: { storyId: string; storyName: string; text: string; source: string }[] = [];
    const hadiths: { storyId: string; storyName: string; text: string; source: string }[] = [];
    const events: { storyId: string; storyName: string; chapterTitle: string; snippet: string }[] = [];

    for (const story of ALL_STORIES) {
      if (
        normalizeArabic(story.name).includes(q) ||
        normalizeArabic(story.title).includes(q) ||
        normalizeArabic(story.subCategory).includes(q)
      ) {
        people.push({
          storyId: story.id,
          name: story.name,
          title: story.title,
          subCategory: story.subCategory
        });
      }

      for (const ch of story.chapters) {
        for (const ev of ch.evidences) {
          if (normalizeArabic(ev.text).includes(q) || normalizeArabic(ev.source).includes(q)) {
            if (ev.type === 'quran') {
              verses.push({
                storyId: story.id,
                storyName: story.name,
                text: ev.text,
                source: ev.source
              });
            } else {
              hadiths.push({
                storyId: story.id,
                storyName: story.name,
                text: ev.text,
                source: ev.source
              });
            }
          }
        }

        const matchedPara = ch.paragraphs.find((p) => normalizeArabic(p).includes(q));
        if (matchedPara || normalizeArabic(ch.title).includes(q)) {
          events.push({
            storyId: story.id,
            storyName: story.name,
            chapterTitle: ch.title,
            snippet: matchedPara || ch.paragraphs[0]
          });
        }
      }
    }

    return { people, verses, hadiths, events };
  }, [query]);

  const totalMatches = results
    ? results.people.length + results.verses.length + results.hadiths.length + results.events.length
    : 0;

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 pb-28 pt-4 space-y-5">
      <div className="hero-banner-bg rounded-2xl p-5 sm:p-6 text-white space-y-3">
        <h1 className="text-xl sm:text-2xl font-extrabold">البحث الشامل في الموسوعة</h1>
        <p className="text-xs sm:text-sm text-emerald-100">
          ابحث بدون تشكيل في أسماء الأنبياء والصحابة، أحداث القصص والمعجزات، الآيات القرآنية، والأحاديث النبوية
        </p>

        <div className="relative">
          <Search className="w-5 h-5 absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-800" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اكتب مثلاً: موسى، الكعبة، زمزم، خالد بن الوليد، الصبر..."
            className="w-full rounded-xl pr-11 pl-10 py-3 text-sm sm:text-base font-semibold bg-white text-slate-900 outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer"
              aria-label="مسح البحث"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {QUICK_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setQuery(tag)}
              className="px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer"
              style={{ backgroundColor: 'rgba(255,255,255,0.16)', color: '#FEF9E7' }}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {results && (
        <div className="space-y-5">
          <div className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
            عُثر على {totalMatches} نتيجة مصنّفة لـ «{query}»
          </div>

          {totalMatches === 0 && (
            <div className="card-subtle rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              لم يتم العثور على نتائج مطابقة. جرّب كلمة أخرى مثل «إبراهيم» أو «بدر» أو «عمر».
            </div>
          )}

          {results.people.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--accent-emerald)' }}>
                <Users className="w-4 h-4" />
                <span>الشخصيات والأنبياء والصحابة ({results.people.length})</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {results.people.map((p) => (
                  <button
                    key={p.storyId}
                    type="button"
                    onClick={() => onOpenStory(p.storyId)}
                    className="card-luxury rounded-xl p-3.5 text-right cursor-pointer hover:opacity-90"
                  >
                    <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                      {p.subCategory}
                    </div>
                    <div className="font-extrabold text-sm sm:text-base mt-0.5">{p.name}</div>
                    <div className="text-xs truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {p.title}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {results.verses.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--accent-emerald)' }}>
                <Sparkles className="w-4 h-4" />
                <span>الآيات القرآنية ({results.verses.length})</span>
              </h2>
              {results.verses.map((v, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onOpenStory(v.storyId)}
                  className="w-full text-right rounded-xl p-4 cursor-pointer block"
                  style={{ backgroundColor: 'var(--accent-emerald-soft)', border: '1px solid var(--accent-emerald)' }}
                >
                  <div className="font-quran text-lg">{`﴿ ${v.text} ﴾`}</div>
                  <div className="text-xs font-bold mt-1.5" style={{ color: 'var(--accent-emerald)' }}>
                    {v.source} • في قصة: {v.storyName}
                  </div>
                </button>
              ))}
            </section>
          )}

          {results.hadiths.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--accent-gold)' }}>
                <ScrollText className="w-4 h-4" />
                <span>الأحاديث النبوية ({results.hadiths.length})</span>
              </h2>
              {results.hadiths.map((h, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onOpenStory(h.storyId)}
                  className="w-full text-right rounded-xl p-4 cursor-pointer block"
                  style={{ backgroundColor: 'var(--accent-gold-soft)', border: '1px solid var(--accent-gold)' }}
                >
                  <div className="font-story text-base">{h.text}</div>
                  <div className="text-xs font-bold mt-1.5" style={{ color: 'var(--accent-gold)' }}>
                    {h.source} • في قصة: {h.storyName}
                  </div>
                </button>
              ))}
            </section>
          )}

          {results.events.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--accent-navy)' }}>
                <BookOpen className="w-4 h-4" />
                <span>أحداث القصص والمعجزات ({results.events.length})</span>
              </h2>
              {results.events.slice(0, 15).map((e, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onOpenStory(e.storyId)}
                  className="w-full text-right card-subtle rounded-xl p-4 cursor-pointer block hover:opacity-90"
                >
                  <div className="text-xs font-bold" style={{ color: 'var(--accent-emerald)' }}>
                    {e.storyName} — {e.chapterTitle}
                  </div>
                  <div className="text-xs sm:text-sm mt-1 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                    {e.snippet}
                  </div>
                </button>
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
};
