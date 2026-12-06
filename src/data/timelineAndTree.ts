import { LineageNode, TimelineItem } from '../types';

export const PROPHETS_LINEAGE_TREE: LineageNode = {
  id: 'adam-node',
  storyId: 'adam',
  name: 'آدم عليه السلام',
  label: 'أبو البشر',
  era: 'بداية البشرية',
  highlight: true,
  children: [
    {
      id: 'idris-node',
      storyId: 'idris',
      name: 'إدريس عليه السلام',
      label: 'الصديق النبي (من نسل شيث)',
      era: 'القرون الأولى',
      children: [
        {
          id: 'nuh-node',
          storyId: 'nuh',
          name: 'نوح عليه السلام',
          label: 'شيخ المرسلين وأول أولي العزم',
          era: 'عصر الطوفان',
          highlight: true,
          children: [
            {
              id: 'hud-node',
              storyId: 'hud',
              name: 'هود عليه السلام',
              label: 'نبي عاد (من نسل سام)',
              era: 'الأحقاف'
            },
            {
              id: 'salih-node',
              storyId: 'salih',
              name: 'صالح عليه السلام',
              label: 'نبي ثمود (من نسل سام)',
              era: 'الحِجر'
            },
            {
              id: 'ibrahim-node',
              storyId: 'ibrahim',
              name: 'إبراهيم عليه السلام',
              label: 'خليل الرحمن وأبو الأنبياء',
              era: 'بابل والشام ومكة',
              highlight: true,
              children: [
                {
                  id: 'lut-node',
                  storyId: 'lut',
                  name: 'لوط عليه السلام',
                  label: 'ابن أخي إبراهيم',
                  era: 'سدوم'
                },
                {
                  id: 'shuayb-node',
                  storyId: 'shuayb',
                  name: 'شعيب عليه السلام',
                  label: 'من نسل مدين بن إبراهيم',
                  era: 'مدين'
                },
                {
                  id: 'ismail-node',
                  storyId: 'ismail',
                  name: 'إسماعيل عليه السلام',
                  label: 'الذبيح — جد العرب العدنانية',
                  era: 'مكة المكرمة',
                  highlight: true,
                  children: [
                    {
                      id: 'muhammad-node',
                      storyId: 'muhammad',
                      name: 'محمد ﷺ',
                      label: 'خاتم الأنبياء والمرسلين (من قريش من نسل عدنان)',
                      era: 'مكة والمدينة (571 — 632م)',
                      highlight: true
                    }
                  ]
                },
                {
                  id: 'ishaq-node',
                  storyId: 'ishaq',
                  name: 'إسحاق عليه السلام',
                  label: 'أبو أنبياء بني إسرائيل',
                  era: 'فلسطين',
                  children: [
                    {
                      id: 'ayyub-node',
                      storyId: 'ayyub',
                      name: 'أيوب وذو الكفل عليهما السلام',
                      label: 'من نسل العيص بن إسحاق',
                      era: 'الشام'
                    },
                    {
                      id: 'yaqub-node',
                      storyId: 'yaqub',
                      name: 'يعقوب (إسرائيل) عليه السلام',
                      label: 'أبو الأسباط الاثني عشر',
                      era: 'كنعان ومصر',
                      children: [
                        {
                          id: 'yusuf-node',
                          storyId: 'yusuf',
                          name: 'يوسف عليه السلام',
                          label: 'الصديق (عزيز مصر)',
                          era: 'مصر'
                        },
                        {
                          id: 'musa-harun-node',
                          storyId: 'musa',
                          name: 'موسى وهارون عليهما السلام',
                          label: 'من سبط لاوي بن يعقوب',
                          era: 'مصر وسيناء',
                          highlight: true,
                          children: [
                            {
                              id: 'ilyas-alyasa-node',
                              storyId: 'ilyas',
                              name: 'إلياس واليسع عليهما السلام',
                              label: 'أنبياء بني إسرائيل بالشام',
                              era: 'بعلبك والشام'
                            },
                            {
                              id: 'yunus-node',
                              storyId: 'yunus',
                              name: 'يونس عليه السلام',
                              label: 'ذو النون — نبي نينوى',
                              era: 'العراق'
                            }
                          ]
                        },
                        {
                          id: 'dawud-node',
                          storyId: 'dawud',
                          name: 'داود عليه السلام',
                          label: 'من سبط يهوذا — النبي الملك',
                          era: 'بيت المقدس',
                          children: [
                            {
                              id: 'sulayman-node',
                              storyId: 'sulayman',
                              name: 'سليمان عليه السلام',
                              label: 'النبي الملك الحكيم',
                              era: 'بيت المقدس',
                              children: [
                                {
                                  id: 'zakariyya-yahya-node',
                                  storyId: 'zakariyya',
                                  name: 'زكريا ويحيى عليهما السلام',
                                  label: 'من نسل سليمان بن داود',
                                  era: 'بيت المقدس'
                                },
                                {
                                  id: 'isa-node',
                                  storyId: 'isa',
                                  name: 'عيسى بن مريم عليه السلام',
                                  label: 'المسيح كلمة الله (من نسل داود عبر أمه مريم)',
                                  era: 'فلسطين',
                                  highlight: true
                                }
                              ]
                            }
                          ]
                        }
                      ]
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

export const TIMELINE_ITEMS: TimelineItem[] = [
  {
    id: 'tl-1',
    storyId: 'creation',
    eraTitle: 'عصر بدء الخليقة',
    period: 'قبل خلق الإنسان',
    title: 'العرش والماء والقلم والسماوات والأرض',
    subtitle: 'خلق الكون والملائكة والجن تمهيداً لخلافة الإنسان',
    section: 'prophets',
    highlights: ['العرش على الماء', 'القلم واللوح المحفوظ', 'خلق السماوات في 6 أيام']
  },
  {
    id: 'tl-2',
    storyId: 'adam',
    eraTitle: 'فجر البشرية',
    period: 'بداية الإنسان',
    title: 'آدم وإدريس عليهما السلام',
    subtitle: 'خلق أبو البشر وتكريمه وبداية مسيرة التوحيد والعلم',
    section: 'prophets',
    highlights: ['تعليم الأسماء كلها', 'التوبة والهبوط للأرض', 'إدريس أول من خط بالقلم']
  },
  {
    id: 'tl-3',
    storyId: 'nuh',
    eraTitle: 'الطوفان والعرب البائدة',
    period: 'بعد 10 قرون من آدم',
    title: 'نوح وهود وصالح عليهم السلام',
    subtitle: 'أول رسول للأرض، سفينة النجاة، ودعوة عاد بالأحقاف وثمود بالحِجر',
    section: 'prophets',
    highlights: ['دعوة 950 سنة', 'استواء السفينة على الجودي', 'ناقة صالح ومعجزتها']
  },
  {
    id: 'tl-4',
    storyId: 'ibrahim',
    eraTitle: 'عصر الخليل وبناء الكعبة',
    period: 'إمام الحنفاء',
    title: 'إبراهيم ولوط وإسماعيل وإسحاق ويعقوب ويوسف',
    subtitle: 'بناء الكعبة المشرفة وتفجر زمزم ونشأة ذرية النبوة في مكة والشام ومصر',
    section: 'prophets',
    highlights: ['برد النار وسلامها', 'رفع قواعد الكعبة', 'أحسن القصص في مصر']
  },
  {
    id: 'tl-5',
    storyId: 'musa',
    eraTitle: 'الكليم وملوك بني إسرائيل',
    period: 'من سيناء إلى بيت المقدس',
    title: 'أيوب ويونس وشعيب وموسى وهارون وداود وسليمان',
    subtitle: 'التوراة وفلق البحر والزبور وتسخير الريح والجن ودعوة نينوى ومدين',
    section: 'prophets',
    highlights: ['التكليم عند الطور', 'فلق البحر الأحمر', 'مملكة داود وسليمان']
  },
  {
    id: 'tl-6',
    storyId: 'isa',
    eraTitle: 'بشارة المسيح',
    period: 'بداية التاريخ الميلادي',
    title: 'زكريا ويحيى وعيسى عليهم السلام',
    subtitle: 'الإنجيل ومعجزات إحياء الموتى بإذن الله والبشارة بالنبي الخاتم أحمد ﷺ',
    section: 'prophets',
    highlights: ['الكلام في المهد', 'إنزال الإنجيل', 'البشارة بأحمد ﷺ ورفعه']
  },
  {
    id: 'tl-7',
    storyId: 'muhammad',
    eraTitle: 'الرسالة الخاتمة',
    period: 'عام الفيل (571م) — 11 هـ',
    title: 'سيدنا محمد ﷺ — السيرة النبوية الكاملة',
    subtitle: 'نزول القرآن، الإسراء والمعراج، الهجرة، بناء الأمة، وفتح مكة الأعظم',
    section: 'prophets',
    highlights: ['غار حراء 610م', 'الهجرة للمدينة 1هـ', 'فتح مكة 8هـ وحجة الوداع 10هـ']
  },
  {
    id: 'tl-8',
    storyId: 'abu-bakr',
    eraTitle: 'عصر الخلافة الراشدة',
    period: '11 هـ — 40 هـ',
    title: 'أبو بكر وعمر وعثمان وعلي رضي الله عنهم',
    subtitle: 'جمع القرآن ونسخه، الدواوين، العدل الراشد، وفتوحات العراق والشام ومصر وفارس',
    section: 'caliphs',
    highlights: ['جمع القرآن ونسخ المصحف', 'فتح بيت المقدس ومصر', 'أول أسطول بحري إسلامي']
  },
  {
    id: 'tl-9',
    storyId: 'khadijah',
    eraTitle: 'جيل الصحابة الكرام',
    period: 'القرن الأول الهجري',
    title: 'العشرة المبشرون وأمهات المؤمنين وقادة الفتح',
    subtitle: 'الجيل الفريد الذي حمل القرآن والعلم والجهاد والأخلاق إلى آفاق العالم',
    section: 'companions',
    highlights: ['خديجة وعائشة وفاطمة', 'خالد بن الوليد وأبو عبيدة', 'بلال وسلمان ومصعب']
  },
  {
    id: 'tl-10',
    storyId: 'umar-abdulaziz',
    eraTitle: 'عصر التابعين والأئمة',
    period: 'القرن الأول وبداية الثاني الهجري',
    title: 'عمر بن عبد العزيز والحسن البصري وكبار التابعين',
    subtitle: 'تدوين السنة النبوية، ازدهار الفقه والزهد، وتجديد العدل في الأمة',
    section: 'tabiin',
    highlights: ['تدوين الحديث النبوي', 'فقهاء المدينة السبعة', 'أويس القرني والحسن البصري']
  }
];
