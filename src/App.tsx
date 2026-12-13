import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FolderTree,
  GitBranch,
  Headphones,
  Home,
  Moon,
  ScrollText,
  Search,
  ShieldCheck,
  Sun,
  Trash2,
  WifiOff,
  Sparkles,
  Play
} from 'lucide-react';
import {
  MainView,
  ReaderSettings,
  ReadingProgress,
  SectionId,
  StoryEntry,
  ThemeMode
} from './types';
import { ALL_STORIES, SECTIONS_META, getStoriesBySection, getStoryById } from './data';
import {
  getOfflineStoryIds,
  removeStoryOffline,
  saveStoriesOffline,
  saveStoryOffline
} from './utils/offlineDb';
import { useStoryAudio } from './hooks/useStoryAudio';
import { AppEmblemSVG, StoryIconSVG } from './components/IslamicIcons';
import { StoryReaderView } from './components/StoryReaderView';
import { TimelineView } from './components/TimelineView';
import { LineageTreeView } from './components/LineageTreeView';
import { SearchView } from './components/SearchView';
import { IndexTreeView } from './components/IndexTreeView';
import { MiniPlayer } from './components/MiniPlayer';
import {
  initializeAdMob,
  isPrivacyOptionsRequired,
  showAdPrivacyOptions,
  showHomeBanner,
  showInterstitialAd
} from './utils/adMob';

const SETTINGS_KEY = 'qasas_noor_settings_v1';
const FAVORITES_KEY = 'qasas_noor_favorites_v1';
const PROGRESS_KEY = 'qasas_noor_progress_v1';

const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'light',
  fontSize: 20,
  lineHeight: 2.05,
  speechRate: 1
};

export function App() {
  const [view, setView] = useState<MainView>('home');
  const [activeSection, setActiveSection] = useState<SectionId>('prophets');
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [previousView, setPreviousView] = useState<MainView>('home');
  const [bannerHeight, setBannerHeight] = useState(0);
  const [bannerRefreshKey, setBannerRefreshKey] = useState(0);
  const [privacyOptionsRequired, setPrivacyOptionsRequired] = useState(false);
  const storyTransitionCount = useRef(0);

  const [settings, setSettings] = useState<ReaderSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [lastProgress, setLastProgress] = useState<ReadingProgress | null>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [offlineIds, setOfflineIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);

  const audio = useStoryAudio(settings.speechRate);

  useEffect(() => {
    void initializeAdMob().then(() => setPrivacyOptionsRequired(isPrivacyOptionsRequired()));
  }, []);

  useEffect(() => {
    if (view !== 'home') {
      setBannerHeight(0);
      return;
    }

    let active = true;
    let removeBanner: (() => Promise<void>) | undefined;

    showHomeBanner((height) => {
      if (active) setBannerHeight(height);
    })
      .then((cleanup) => {
        if (active) {
          removeBanner = cleanup;
        } else {
          void cleanup().catch((error) => console.error('تعذر إزالة إعلان البانر', error));
        }
      })
      .catch((error) => console.error('تعذر عرض إعلان البانر', error));

    return () => {
      active = false;
      if (removeBanner) {
        void removeBanner().catch((error) => console.error('تعذر إزالة إعلان البانر', error));
      }
      setBannerHeight(0);
    };
  }, [view, bannerRefreshKey]);

  const manageAdPrivacyOptions = () => {
    void showAdPrivacyOptions()
      .then((canRequestAds) => {
        setPrivacyOptionsRequired(isPrivacyOptionsRequired());
        setBannerHeight(0);
        if (canRequestAds && view === 'home') {
          setBannerRefreshKey((key) => key + 1);
        }
      })
      .catch((error) => {
        console.error('تعذر فتح خيارات خصوصية الإعلانات', error);
        showToast('تعذر فتح خيارات الخصوصية');
      });
  };

  // Sync theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        settings.theme === 'night' ? '#0B131E' : settings.theme === 'sepia' ? '#8C6214' : '#047857'
      );
    }
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  // Handle manifest shortcut query parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sec = params.get('section') as SectionId | null;
    const v = params.get('view') as MainView | null;
    if (sec && SECTIONS_META.some((s) => s.id === sec)) {
      setActiveSection(sec);
    }
    if (v && ['home', 'index', 'timeline', 'tree', 'search', 'favorites', 'offline'].includes(v)) {
      setView(v);
    }
  }, []);

  // Load IndexedDB offline story IDs
  useEffect(() => {
    getOfflineStoryIds().then((ids) => setOfflineIds(new Set(ids)));
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const updateSettings = (partial: Partial<ReaderSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const cycleTheme = () => {
    const order: ThemeMode[] = ['light', 'sepia', 'night'];
    const next = order[(order.indexOf(settings.theme) + 1) % order.length];
    updateSettings({ theme: next });
  };

  const openStory = (storyId: string) => {
    if (view === 'story' && activeStoryId && activeStoryId !== storyId) {
      storyTransitionCount.current += 1;
      if (storyTransitionCount.current % 3 === 0) {
        void showInterstitialAd();
      }
    }

    if (view !== 'story') setPreviousView(view);
    setActiveStoryId(storyId);
    setView('story');
    const mainEl = document.getElementById('main-scroll-container');
    if (mainEl) mainEl.scrollTop = 0;
  };

  const toggleFavorite = (storyId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(storyId);
      const next = exists ? prev.filter((id) => id !== storyId) : [...prev, storyId];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      showToast(exists ? 'أُزيلت القصة من المفضلة' : 'أُضيفت القصة إلى المفضلة ✓');
      return next;
    });
  };

  const toggleOfflineStory = async (story: StoryEntry) => {
    const exists = offlineIds.has(story.id);
    if (exists) {
      await removeStoryOffline(story.id);
      setOfflineIds((prev) => {
        const next = new Set(prev);
        next.delete(story.id);
        return next;
      });
      showToast('تمت إزالة القصة من التخزين الأوفلاين');
    } else {
      await saveStoryOffline(story);
      setOfflineIds((prev) => new Set(prev).add(story.id));
      showToast(`تم تحميل «${story.shortName}» للقراءة أوفلاين ✓`);
    }
  };

  const downloadSectionOffline = async (_sectionId: SectionId, stories: StoryEntry[]) => {
    await saveStoriesOffline(stories);
    setOfflineIds((prev) => {
      const next = new Set(prev);
      stories.forEach((s) => next.add(s.id));
      return next;
    });
    showToast(`تم تحميل القسم بالكامل (${stories.length} قصص) أوفلاين ✓`);
  };

  const downloadAllOffline = async () => {
    await saveStoriesOffline(ALL_STORIES);
    setOfflineIds(new Set(ALL_STORIES.map((s) => s.id)));
    showToast(`تم تحميل الموسوعة بالكامل (${ALL_STORIES.length} سيرة موثقة) أوفلاين ✓`);
  };

  const saveProgress = (storyId: string, chapterId: string, paragraphIndex: number) => {
    const prog: ReadingProgress = {
      storyId,
      chapterId,
      paragraphIndex,
      updatedAt: Date.now()
    };
    setLastProgress(prog);
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(prog));
    } catch {
      // ignore
    }
  };

  const sectionStories = useMemo(() => getStoriesBySection(activeSection), [activeSection]);
  const currentStory = activeStoryId ? getStoryById(activeStoryId) : undefined;

  const { prevStory, nextStory } = useMemo(() => {
    if (!currentStory) return { prevStory: undefined, nextStory: undefined };
    const list = getStoriesBySection(currentStory.section);
    const idx = list.findIndex((s) => s.id === currentStory.id);
    return {
      prevStory: idx > 0 ? list[idx - 1] : undefined,
      nextStory: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : undefined
    };
  }, [currentStory]);

  const lastStory = lastProgress ? getStoryById(lastProgress.storyId) : undefined;

  const navItems: { id: MainView; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'الرئيسية', icon: <Home className="w-5 h-5" /> },
    { id: 'index', label: 'الفهرس الشامل', icon: <FolderTree className="w-5 h-5" /> },
    { id: 'timeline', label: 'الخط الزمني', icon: <Clock className="w-5 h-5" /> },
    { id: 'tree', label: 'شجرة الأنبياء', icon: <GitBranch className="w-5 h-5" /> },
    { id: 'search', label: 'البحث الشامل', icon: <Search className="w-5 h-5" /> },
    { id: 'favorites', label: 'المفضلة', icon: <Bookmark className="w-5 h-5" /> },
    { id: 'offline', label: 'مكتبة أوفلاين', icon: <WifiOff className="w-5 h-5" /> }
  ];

  const themeIcon =
    settings.theme === 'light' ? (
      <Sun className="w-4 h-4" />
    ) : settings.theme === 'sepia' ? (
      <ScrollText className="w-4 h-4" />
    ) : (
      <Moon className="w-4 h-4" />
    );

  const themeName =
    settings.theme === 'light' ? 'مضيء' : settings.theme === 'sepia' ? 'مخطوطة' : 'ليلي';

  return (
    <div
      className="w-full h-[100dvh] flex overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-page)',
        paddingBottom: bannerHeight > 0 ? `${bannerHeight}px` : undefined
      }}
    >
      {/* Desktop & Tablet Luxury Right Sidebar (RTL) */}
      <aside
        className="hidden lg:flex flex-col w-[276px] shrink-0 h-full border-l"
        style={{ backgroundColor: 'var(--bg-sidebar)', borderColor: 'var(--border-gold)' }}
      >
        <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <AppEmblemSVG size={46} />
          <div className="min-w-0">
            <div className="font-extrabold text-base leading-tight" style={{ color: 'var(--text-primary)' }}>
              موسوعة قصص النور
            </div>
            <div className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
              Qasas Al-Noor Pro
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 scroll-area" aria-label="التنقل الرئيسي">
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-emerald)' : 'transparent',
                  color: active ? '#FFFFFF' : 'var(--text-secondary)'
                }}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.id === 'favorites' && favorites.length > 0 && (
                  <span
                    className="text-[11px] px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: active ? 'rgba(255,255,255,0.22)' : 'var(--accent-gold-soft)',
                      color: active ? '#FFFFFF' : 'var(--accent-gold)'
                    }}
                  >
                    {favorites.length}
                  </span>
                )}
                {item.id === 'offline' && offlineIds.size > 0 && (
                  <span
                    className="text-[11px] px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: active ? 'rgba(255,255,255,0.22)' : 'var(--accent-emerald-soft)',
                      color: active ? '#FFFFFF' : 'var(--accent-emerald)'
                    }}
                  >
                    {offlineIds.size}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4 pb-1 px-2 text-[11px] font-extrabold" style={{ color: 'var(--text-muted)' }}>
            أقسام الموسوعة
          </div>
          {SECTIONS_META.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => {
                setActiveSection(sec.id);
                setView('home');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor:
                  view === 'home' && activeSection === sec.id ? 'var(--accent-emerald-soft)' : 'transparent',
                color:
                  view === 'home' && activeSection === sec.id
                    ? 'var(--accent-emerald)'
                    : 'var(--text-secondary)'
              }}
            >
              <StoryIconSVG iconKey={sec.iconKey} className="w-4 h-4 shrink-0" />
              <span className="truncate">{sec.shortTitle}</span>
            </button>
          ))}
        </nav>

        {/* Sidebar Theme Switcher */}
        <div className="p-3 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="grid grid-cols-3 gap-1">
            {(['light', 'sepia', 'night'] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => updateSettings({ theme: mode })}
                className="py-1.5 rounded-lg text-[11px] font-bold cursor-pointer"
                style={{
                  backgroundColor: settings.theme === mode ? 'var(--accent-emerald)' : 'var(--bg-elevated)',
                  color: settings.theme === mode ? '#FFFFFF' : 'var(--text-secondary)'
                }}
              >
                {mode === 'light' ? 'مضيء' : mode === 'sepia' ? 'مخطوطة' : 'ليلي'}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content Area (100% Width & Height) */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Mobile Top Bar */}
        <header
          className="lg:hidden flex items-center justify-between px-3.5 py-2.5 border-b shrink-0"
          style={{ backgroundColor: 'var(--bg-sidebar)', borderColor: 'var(--border-gold)' }}
        >
          <button
            type="button"
            onClick={() => setView('home')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <AppEmblemSVG size={36} />
            <div className="text-right">
              <div className="font-extrabold text-sm leading-tight" style={{ color: 'var(--text-primary)' }}>
                موسوعة قصص النور برو
              </div>
              <div className="text-[10px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                مقروءة ومسموعة وموثّقة بالأدلة
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            {privacyOptionsRequired && (
              <button
                type="button"
                onClick={manageAdPrivacyOptions}
                aria-label="خيارات خصوصية الإعلانات"
                title="خيارات خصوصية الإعلانات"
                className="p-2 rounded-xl cursor-pointer"
                style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent-emerald)' }}
              >
                <ShieldCheck className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setView('offline')}
              aria-label="مكتبة أوفلاين"
              className="p-2 rounded-xl cursor-pointer relative"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent-emerald)' }}
            >
              <Download className="w-4 h-4" />
              {offlineIds.size > 0 && (
                <span className="absolute -top-1 -left-1 w-4 h-4 rounded-full text-[9px] font-extrabold bg-emerald-600 text-white flex items-center justify-center">
                  {offlineIds.size}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setView('favorites')}
              aria-label="المفضلة"
              className="p-2 rounded-xl cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent-gold)' }}
            >
              <Bookmark className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              title={`الوضع الحالي: ${themeName}`}
              className="px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
            >
              {themeIcon}
              <span className="hidden xs:inline">{themeName}</span>
            </button>
          </div>
        </header>

        {/* Scrollable Viewport */}
        <main id="main-scroll-container" className="flex-1 scroll-area w-full">
          {view === 'home' && (
            <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 pb-28 pt-4 space-y-5">
              {/* Hero Welcome Banner */}
              <section className="hero-banner-bg rounded-2xl p-5 sm:p-7 text-white">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/15 text-amber-200">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>موسوعة إسلامية موثقة بالقرآن والسنة الصحيحة</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold leading-snug">
                      موسوعة قصص النور برو
                    </h1>
                    <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                      رحلة إيمانية متسلسلة من بداية الخليقة وقصص الأنبياء الخمسة والعشرين والسيرة النبوية،
                      إلى الخلفاء الراشدين والصحابة الكرام والتابعين — مقروءة ومسموعة وأوفلاين 100%.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setView('search')}
                      className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-white text-emerald-900 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Search className="w-4 h-4" />
                      <span>ابحث في الموسوعة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('tree')}
                      className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold gold-gradient text-slate-950 flex items-center gap-1.5 cursor-pointer"
                    >
                      <GitBranch className="w-4 h-4" />
                      <span>شجرة الأنبياء</span>
                    </button>
                  </div>
                </div>

                {/* Continue Reading Shortcut */}
                {lastStory && (
                  <div className="mt-4 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs sm:text-sm text-amber-100 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 shrink-0" />
                      <span>
                        متابعة آخر قراءة: <strong className="text-white">{lastStory.name}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openStory(lastStory.id)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-extrabold bg-white/20 hover:bg-white/30 text-white cursor-pointer"
                    >
                      أكمل القراءة ←
                    </button>
                  </div>
                )}
              </section>

              {/* 4 Main Encyclopedia Sections */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                {SECTIONS_META.map((sec) => {
                  const selected = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setActiveSection(sec.id)}
                      className="text-right rounded-2xl p-3.5 sm:p-4 cursor-pointer transition-all"
                      style={{
                        backgroundColor: selected ? 'var(--accent-emerald-soft)' : 'var(--bg-card)',
                        border: selected
                          ? `2px solid ${sec.accent}`
                          : '1px solid var(--border-gold)'
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                          style={{ backgroundColor: sec.accent }}
                        >
                          <StoryIconSVG iconKey={sec.iconKey} className="w-5 h-5" />
                        </div>
                        <span
                          className="text-[10px] sm:text-[11px] font-extrabold px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
                        >
                          {sec.badge}
                        </span>
                      </div>
                      <div className="font-extrabold text-xs sm:text-sm leading-snug" style={{ color: 'var(--text-primary)' }}>
                        {sec.title}
                      </div>
                      <div className="text-[11px] mt-1 line-clamp-2 hidden sm:block" style={{ color: 'var(--text-muted)' }}>
                        {sec.subtitle}
                      </div>
                    </button>
                  );
                })}
              </section>

              {/* Active Section Header + Offline Section Download */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    {SECTIONS_META.find((s) => s.id === activeSection)?.title}
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    مرتّبة زمنياً • {sectionStories.length} سيرة تفصيلية موثقة بالقرآن والسنة
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => downloadSectionOffline(activeSection, sectionStories)}
                  className="px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer card-luxury"
                  style={{ color: 'var(--accent-emerald)' }}
                >
                  <Download className="w-4 h-4" />
                  <span>تحميل القسم أوفلاين</span>
                </button>
              </div>

              {/* Stories Grid */}
              <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {sectionStories.map((story, idx) => {
                  const isDown = offlineIds.has(story.id);
                  const isFav = favorites.includes(story.id);
                  return (
                    <article
                      key={story.id}
                      className="card-luxury rounded-2xl p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => openStory(story.id)}
                            className="flex items-center gap-3 text-right min-w-0 flex-1 cursor-pointer"
                          >
                            <div
                              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: 'var(--accent-emerald-soft)',
                                color: 'var(--accent-emerald)',
                                border: '1px solid var(--border-gold)'
                              }}
                            >
                              <StoryIconSVG iconKey={story.iconKey} className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md"
                                  style={{ backgroundColor: 'var(--accent-gold-soft)', color: 'var(--accent-gold)' }}
                                >
                                  #{idx + 1}
                                </span>
                                <span className="text-[11px] font-bold truncate" style={{ color: 'var(--text-muted)' }}>
                                  {story.subCategory}
                                </span>
                              </div>
                              <h3
                                className="font-extrabold text-sm sm:text-base truncate mt-0.5"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {story.name}
                              </h3>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleFavorite(story.id)}
                            aria-label="مفضلة"
                            className="p-1.5 rounded-lg cursor-pointer shrink-0"
                            style={{ color: isFav ? 'var(--accent-gold)' : 'var(--text-muted)' }}
                          >
                            <Bookmark className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                          </button>
                        </div>

                        <p
                          onClick={() => openStory(story.id)}
                          className="text-xs sm:text-sm mt-2.5 line-clamp-3 leading-relaxed cursor-pointer"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {story.summary}
                        </p>
                      </div>

                      <div
                        className="flex items-center justify-between gap-2 pt-3 border-t"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openStory(story.id)}
                            className="px-3 py-1.5 rounded-xl text-xs font-extrabold text-white cursor-pointer"
                            style={{ backgroundColor: 'var(--accent-emerald)' }}
                          >
                            اقرأ القصة
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              openStory(story.id);
                              audio.playStory(story);
                            }}
                            title="استماع فوري"
                            className="px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                            style={{ backgroundColor: 'var(--accent-gold-soft)', color: 'var(--accent-gold)' }}
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>استمع</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleOfflineStory(story)}
                          title={isDown ? 'محفوظة أوفلاين' : 'تحميل القصة أوفلاين'}
                          className="p-1.5 rounded-lg flex items-center gap-1 text-[11px] font-bold cursor-pointer"
                          style={{
                            color: isDown ? 'var(--accent-emerald)' : 'var(--text-muted)',
                            backgroundColor: isDown ? 'var(--accent-emerald-soft)' : 'transparent'
                          }}
                        >
                          {isDown ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>
            </div>
          )}

          {view === 'story' && currentStory && (
            <StoryReaderView
              story={currentStory}
              settings={settings}
              isFavorite={favorites.includes(currentStory.id)}
              isOffline={offlineIds.has(currentStory.id)}
              activeSegment={audio.activeSegment}
              voiceOptions={audio.voiceOptions}
              selectedVoiceId={audio.selectedVoiceId}
              onSelectVoice={audio.setSelectedVoiceId}
              prevStory={prevStory}
              nextStory={nextStory}
              onBack={() => setView(previousView)}
              onSelectStory={openStory}
              onToggleFavorite={toggleFavorite}
              onToggleOffline={toggleOfflineStory}
              onPlayStory={audio.playStory}
              onRestartStory={audio.restartStory}
              onUpdateSettings={updateSettings}
              onSaveProgress={saveProgress}
            />
          )}

          {view === 'index' && (
            <IndexTreeView
              offlineIds={offlineIds}
              onOpenStory={openStory}
              onDownloadSection={downloadSectionOffline}
            />
          )}

          {view === 'timeline' && <TimelineView onOpenStory={openStory} />}

          {view === 'tree' && <LineageTreeView onOpenStory={openStory} />}

          {view === 'search' && <SearchView onOpenStory={openStory} />}

          {view === 'favorites' && (
            <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 pb-28 pt-4 space-y-4">
              <div className="hero-banner-bg rounded-2xl p-5 text-white">
                <h1 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-amber-300" />
                  <span>القصص المفضلة ({favorites.length})</span>
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100 mt-1">
                  مكتبتك الخاصة من السير والقصص التي حفظتها للرجوع السريع
                </p>
              </div>
              {favorites.length === 0 ? (
                <div className="card-subtle rounded-2xl p-8 text-center space-y-2">
                  <div className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
                    لم تُضف أي قصة للمفضلة بعد
                  </div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    اضغط على أيقونة العلامة المرجعية في أي قصة لإضافتها هنا.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {favorites.map((id) => {
                    const st = getStoryById(id);
                    if (!st) return null;
                    return (
                      <div key={id} className="card-luxury rounded-2xl p-4 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openStory(st.id)}
                          className="text-right min-w-0 flex-1 cursor-pointer"
                        >
                          <div className="font-extrabold text-sm">{st.name}</div>
                          <div className="text-xs truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                            {st.title}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(st.id)}
                          className="p-2 rounded-lg text-red-600 cursor-pointer"
                          aria-label="حذف من المفضلة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {view === 'offline' && (
            <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 pb-28 pt-4 space-y-4">
              <div className="hero-banner-bg rounded-2xl p-5 sm:p-6 text-white flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2">
                    <WifiOff className="w-5 h-5 text-amber-300" />
                    <span>مكتبة التحميل أوفلاين (IndexedDB)</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-emerald-100 mt-1">
                    محمّل حالياً {offlineIds.size} من أصل {ALL_STORIES.length} قصة للعمل بدون إنترنت 100%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={downloadAllOffline}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold gold-gradient text-slate-950 flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>تحميل الموسوعة بالكامل ({ALL_STORIES.length})</span>
                </button>
              </div>

              {offlineIds.size === 0 ? (
                <div className="card-subtle rounded-2xl p-8 text-center space-y-3">
                  <div className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
                    لا توجد قصص محمّلة في IndexedDB حالياً
                  </div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    اضغط «تحميل الموسوعة بالكامل» لحفظ جميع القصص والأدلة والاختبارات على جهازك لتعمل بدون إنترنت.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Array.from(offlineIds).map((id) => {
                    const st = getStoryById(id);
                    if (!st) return null;
                    return (
                      <div key={id} className="card-luxury rounded-2xl p-4 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openStory(st.id)}
                          className="text-right min-w-0 flex-1 cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="font-extrabold text-sm truncate">{st.name}</span>
                          </div>
                          <div className="text-xs truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                            {st.subCategory} • {st.chapters.length} فصول
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleOfflineStory(st)}
                          className="p-2 rounded-lg text-red-600 cursor-pointer"
                          aria-label="حذف النسخة الأوفلاين"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Persistent Follow-Along Mini Audio Player */}
        <MiniPlayer
          currentStory={audio.currentStory}
          activeSegment={audio.activeSegment}
          isPlaying={audio.isPlaying}
          isPaused={audio.isPaused}
          segmentIndex={audio.segmentIndex}
          totalSegments={audio.totalSegments}
          speechRate={settings.speechRate}
          sleepMinutesLeft={audio.sleepMinutesLeft}
          voiceOptions={audio.voiceOptions}
          selectedVoiceId={audio.selectedVoiceId}
          voiceNotice={audio.voiceNotice}
          onSelectVoice={audio.setSelectedVoiceId}
          onTogglePlayPause={audio.togglePlayPause}
          onNext={audio.nextSegment}
          onPrev={audio.prevSegment}
          onStop={audio.stop}
          onRestartStory={audio.restartStory}
          onChangeRate={(r) => updateSettings({ speechRate: r })}
          onSetSleepTimer={audio.setSleepTimer}
          onOpenStory={openStory}
        />

        {/* Toast Notification */}
        {toast && (
          <div
            className="fixed top-16 lg:top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-white shadow-lg"
            style={{ backgroundColor: 'var(--accent-emerald)' }}
          >
            {toast}
          </div>
        )}

        {/* Mobile Bottom Navigation Bar */}
        <nav
          className="lg:hidden grid grid-cols-5 border-t shrink-0 h-[60px]"
          style={{ backgroundColor: 'var(--bg-sidebar)', borderColor: 'var(--border-gold)' }}
          aria-label="شريط التنقل السفلي"
        >
          {[
            { id: 'home' as MainView, label: 'الرئيسية', icon: <Home className="w-5 h-5" /> },
            { id: 'index' as MainView, label: 'الفهرس', icon: <FolderTree className="w-5 h-5" /> },
            { id: 'timeline' as MainView, label: 'الزمني', icon: <Clock className="w-5 h-5" /> },
            { id: 'tree' as MainView, label: 'الشجرة', icon: <GitBranch className="w-5 h-5" /> },
            { id: 'search' as MainView, label: 'البحث', icon: <Search className="w-5 h-5" /> }
          ].map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer"
                style={{ color: active ? 'var(--accent-emerald)' : 'var(--text-muted)' }}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default App;
