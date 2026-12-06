import { SectionId, StoryEntry } from '../types';
import { PROPHETS_PART_1 } from './prophetsPart1';
import { PROPHETS_PART_2 } from './prophetsPart2';
import { SEERAH_DATA } from './seerahData';
import { CALIPHS_DATA } from './caliphsData';
import { COMPANIONS_DATA } from './companionsData';
import { TABIIN_DATA } from './tabiinData';

export interface SectionMeta {
  id: SectionId;
  title: string;
  shortTitle: string;
  subtitle: string;
  iconKey: string;
  accent: string;
  badge: string;
}

export const SECTIONS_META: SectionMeta[] = [
  {
    id: 'prophets',
    title: 'بداية الخليقة وقصص الأنبياء',
    shortTitle: 'الأنبياء والسيرة',
    subtitle: 'بدء الخلق وجميع الأنبياء الخمسة والعشرين بالترتيب وختاماً السيرة النبوية الكاملة',
    iconKey: 'crescent',
    accent: '#047857',
    badge: '26 مدخلاً موثقاً'
  },
  {
    id: 'caliphs',
    title: 'الخلفاء الراشدون',
    shortTitle: 'الخلفاء الراشدون',
    subtitle: 'أبو بكر وعمر وعثمان وعلي رضي الله عنهم: النشأة والخلافة والفتوحات والاستشهاد',
    iconKey: 'scales',
    accent: '#C69320',
    badge: '4 خلفاء راشدين'
  },
  {
    id: 'companions',
    title: 'سِير الصحابة الكرام',
    shortTitle: 'الصحابة الكرام',
    subtitle: 'العشرة المبشرون بالجنة، أمهات المؤمنين والصحابيات، وقادة ومشاهير الصحابة',
    iconKey: 'shield',
    accent: '#1E3A5F',
    badge: '17 سيرة عطرة'
  },
  {
    id: 'tabiin',
    title: 'سِير التابعين والأئمة',
    shortTitle: 'التابعون والأئمة',
    subtitle: 'عمر بن عبد العزيز، الحسن البصري، سعيد بن المسيب، أويس القرني، عروة وعطاء',
    iconKey: 'lamp',
    accent: '#0F766E',
    badge: '6 أئمة قدوة'
  }
];

export const ALL_STORIES: StoryEntry[] = [
  ...PROPHETS_PART_1,
  ...PROPHETS_PART_2,
  ...SEERAH_DATA,
  ...CALIPHS_DATA,
  ...COMPANIONS_DATA,
  ...TABIIN_DATA
];

export function getStoriesBySection(section: SectionId): StoryEntry[] {
  return ALL_STORIES.filter((s) => s.section === section).sort((a, b) => a.order - b.order);
}

export function getStoryById(id: string): StoryEntry | undefined {
  return ALL_STORIES.find((s) => s.id === id);
}
