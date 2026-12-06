import React, { useState } from 'react';
import { ChevronDown, ChevronLeft, CheckCircle2, Download, FolderTree } from 'lucide-react';
import { SECTIONS_META, getStoriesBySection } from '../data';
import { SectionId, StoryEntry } from '../types';
import { StoryIconSVG } from './IslamicIcons';

interface IndexTreeViewProps {
  offlineIds: Set<string>;
  onOpenStory: (storyId: string) => void;
  onDownloadSection: (sectionId: SectionId, stories: StoryEntry[]) => void;
}

export const IndexTreeView: React.FC<IndexTreeViewProps> = ({
  offlineIds,
  onOpenStory,
  onDownloadSection
}) => {
  const [openSections, setOpenSections] = useState<Record<SectionId, boolean>>({
    prophets: true,
    caliphs: true,
    companions: false,
    tabiin: false
  });

  const toggleSec = (id: SectionId) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 pb-28 pt-4 space-y-4">
      <div className="hero-banner-bg rounded-2xl p-5 sm:p-6 text-white">
        <div className="flex items-center gap-2 text-amber-200 text-xs font-bold mb-1">
          <FolderTree className="w-4 h-4" />
          <span>أقسام ← شخصيات ← فصول تفصيلية</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold">الفهرس الشجري الشامل للموسوعة</h1>
        <p className="text-xs sm:text-sm text-emerald-100 mt-1">
          انتقل لأي نبي أو خليفة أو صحابي أو فصل بضغطة واحدة، وحمّل أي قسم بالكامل للقراءة بدون إنترنت
        </p>
      </div>

      <div className="space-y-3">
        {SECTIONS_META.map((sec) => {
          const stories = getStoriesBySection(sec.id);
          const allDownloaded = stories.every((s) => offlineIds.has(s.id));
          const isOpen = openSections[sec.id];

          return (
            <div key={sec.id} className="card-luxury rounded-2xl overflow-hidden">
              <div className="p-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleSec(sec.id)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-right cursor-pointer"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: sec.accent }}
                  >
                    <StoryIconSVG iconKey={sec.iconKey} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-sm sm:text-base">{sec.title}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {stories.length} شخصية • {stories.reduce((acc, s) => acc + s.chapters.length, 0)} فصلاً
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onDownloadSection(sec.id, stories)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    style={{
                      backgroundColor: allDownloaded ? 'var(--accent-emerald-soft)' : 'var(--bg-elevated)',
                      color: allDownloaded ? 'var(--accent-emerald)' : 'var(--text-primary)'
                    }}
                  >
                    {allDownloaded ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{allDownloaded ? 'محمّل بالكامل' : 'تحميل القسم'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSec(sec.id)}
                    className="p-1.5 rounded-lg cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {isOpen ? <ChevronDown className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="px-4 pb-4 space-y-2 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  {stories.map((story, idx) => (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => onOpenStory(story.id)}
                      className="w-full text-right rounded-xl p-3 flex items-start justify-between gap-2 cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: 'var(--bg-elevated)' }}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 text-white"
                            style={{ backgroundColor: sec.accent }}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-bold text-sm">{story.name}</span>
                          {offlineIds.has(story.id) && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] mt-1 mr-8" style={{ color: 'var(--text-secondary)' }}>
                          الفصول: {story.chapters.map((c) => c.title).join(' • ')}
                        </div>
                      </div>
                      <ChevronLeft className="w-4 h-4 shrink-0 mt-1" style={{ color: 'var(--text-muted)' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
