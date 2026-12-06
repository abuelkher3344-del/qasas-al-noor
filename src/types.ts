export type SectionId = 'prophets' | 'caliphs' | 'companions' | 'tabiin';

export type ThemeMode = 'light' | 'sepia' | 'night';

export type MainView =
  | 'home'
  | 'index'
  | 'story'
  | 'timeline'
  | 'tree'
  | 'search'
  | 'favorites'
  | 'offline';

export interface Evidence {
  type: 'quran' | 'hadith';
  text: string;
  source: string;
}

export interface StoryChapter {
  id: string;
  title: string;
  stage: string;
  paragraphs: string[];
  evidences: Evidence[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StoryEntry {
  id: string;
  section: SectionId;
  subCategory: string;
  order: number;
  name: string;
  shortName: string;
  title: string;
  era: string;
  location: string;
  iconKey: string;
  summary: string;
  audioUrl?: string;
  audioNote?: string;
  chapters: StoryChapter[];
  lessons: string[];
  quiz: QuizQuestion[];
}

export interface ReadingProgress {
  storyId: string;
  chapterId: string;
  paragraphIndex: number;
  updatedAt: number;
}

export interface ReaderSettings {
  theme: ThemeMode;
  fontSize: number; // 16 to 28
  lineHeight: number; // 1.7 to 2.5
  speechRate: number; // 0.75 to 1.75
}

export interface LineageNode {
  id: string;
  storyId?: string;
  name: string;
  label: string;
  era: string;
  highlight?: boolean;
  children?: LineageNode[];
}

export interface TimelineItem {
  id: string;
  storyId: string;
  eraTitle: string;
  period: string;
  title: string;
  subtitle: string;
  section: SectionId;
  highlights: string[];
}
