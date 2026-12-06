import React from 'react';
import { Clock, ChevronLeft, Sparkles } from 'lucide-react';
import { TIMELINE_ITEMS } from '../data/timelineAndTree';

interface TimelineViewProps {
  onOpenStory: (storyId: string) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ onOpenStory }) => {
  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 pb-28 pt-4 space-y-5">
      <div className="hero-banner-bg rounded-2xl p-5 sm:p-6 text-white">
        <div className="flex items-center gap-2 text-amber-200 text-xs font-bold mb-1">
          <Clock className="w-4 h-4" />
          <span>رحلة عبر التاريخ الإسلامي</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold">الخط الزمني التفاعلي للموسوعة</h1>
        <p className="text-xs sm:text-sm text-emerald-100 mt-1">
          تسلسل العصور من بداية الخليقة والأنبياء الكرام حتى الخلفاء الراشدين والصحابة والتابعين
        </p>
      </div>

      <div className="relative pr-6 sm:pr-8 space-y-4">
        {/* Vertical timeline rail */}
        <div
          className="absolute top-2 bottom-2 right-2.5 sm:right-3.5 w-1 rounded-full"
          style={{ backgroundColor: 'var(--border-gold)' }}
        />

        {TIMELINE_ITEMS.map((item, idx) => (
          <div key={item.id} className="relative">
            {/* Node dot */}
            <div
              className="absolute -right-[22px] sm:-right-[26px] top-5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold text-white"
              style={{
                backgroundColor: idx % 2 === 0 ? 'var(--accent-emerald)' : 'var(--accent-gold)',
                border: '2px solid var(--bg-page)'
              }}
            >
              {idx + 1}
            </div>

            <button
              type="button"
              onClick={() => onOpenStory(item.storyId)}
              className="w-full text-right card-luxury rounded-2xl p-4 sm:p-5 hover:opacity-95 cursor-pointer block"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span
                  className="text-xs font-extrabold px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-emerald-soft)', color: 'var(--accent-emerald)' }}
                >
                  {item.eraTitle}
                </span>
                <span className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {item.period}
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {item.title}
              </h2>
              <p className="text-xs sm:text-sm mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {item.subtitle}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex flex-wrap gap-1.5">
                  {item.highlights.map((h, i) => (
                    <span
                      key={i}
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-lg flex items-center gap-1"
                      style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
                    >
                      <Sparkles className="w-3 h-3" style={{ color: 'var(--accent-gold)' }} />
                      {h}
                    </span>
                  ))}
                </div>
                <span className="text-xs font-extrabold flex items-center gap-0.5" style={{ color: 'var(--accent-emerald)' }}>
                  <span>اقرأ القصة</span>
                  <ChevronLeft className="w-4 h-4" />
                </span>
              </div>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
