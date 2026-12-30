export const ADHKAR_OCCASIONS = ['morning', 'evening', 'waking', 'sleep', 'after-prayer', 'clothing', 'leaving-home', 'food', 'travel'] as const;
export type AdhkarOccasion = typeof ADHKAR_OCCASIONS[number];

import type { SahihSlug } from './sahih';
import { openingOf, passage, type BookPiece, type Passage } from './bookText';
import witness from './adhkar/author-excerpts.json';
import { surahName } from './quran/surahNames';
import { num } from './quran/arabicNumber';

export type AdhkarCitation = {
  source: 'adhkar-nawawi' | 'nataij-afkar' | 'adhkar-nawawi-mustu';
  volume: number;
  page: number;
  report?: number;
  url: string;
};

export type DhikrGrade = {
  rank: 'sahih' | 'hasan' | 'hasan-sahih' | 'isnad-sahih' | 'in-sahih';
  scholar: string;
  quote: string;
  citation: AdhkarCitation;
  reportedBy?: string;
};

export type Dhikr = {
  id: string;
  occasions: readonly AdhkarOccasion[];
  content: { kind: 'text'; text: string; parts?: readonly string[] } | {
    kind: 'quran';
    ranges: readonly { surah: number; from: number; to: number }[];
  };
  citation: AdhkarCitation;
  collections: readonly string[];
  grades: readonly DhikrGrade[];
  occasionQuote: string;
  repeat?: { count: number; quote: string; scope: 'whole-selection' };
  instructionQuote?: string;
  virtueQuote?: string;
  promiseThrough?: string;
  noteQuote?: string;
  fixes?: readonly DhikrFix[];
  reportFixes?: readonly DhikrFix[];
  steps?: readonly DhikrStep[];
  sahih?: DhikrSahih;
};

export type SahihCitation = { book: SahihSlug; n: number; shamela: number };

export type SahihVariant = SahihCitation & {
  quote: string;
  lead?: string;
  differs: string;
};

export type DhikrSahih = SahihCitation & {
  also: readonly SahihCitation[];
  variants: readonly SahihVariant[];
  judgment: { quote: string; about: string; scholar: string; citation: AdhkarCitation };
};

export type DhikrStep = { count: number; quote: string };

export type DhikrFix = { printed: string; reads: string; quote: string; citation: AdhkarCitation };

export const ADHKAR: readonly Dhikr[] = [
  {
    "id": "waking-life",
    "occasions": [
      "waking"
    ],
    "content": {
      "kind": "text",
      "text": "الحَمْدُ لِلَّهِ الَّذي أحْيانا بَعْدَما أماتَنا وإلَيْهِ النشور"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 19,
      "url": "https://shamela.ws/book/1956/17",
      "report": 37
    },
    "collections": [
      "صحيح البخاري"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح",
        "citation": {
          "source": "nataij-afkar",
          "volume": 1,
          "page": 109,
          "url": "https://shamela.ws/book/30108/117"
        }
      }
    ],
    "occasionQuote": "وإذَا اسْتَيْقَظَ قالَ"
  },
  {
    "id": "waking-spirit",
    "occasions": [
      "waking"
    ],
    "content": {
      "kind": "text",
      "text": "الحَمْدُ لِلَّهِ الَّذي رَدَّ عَلَيّ رُوحِي، وَعافانِي في جَسَدِي، وأذِن لي بذكره"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 20,
      "url": "https://shamela.ws/book/1956/18",
      "report": 38
    },
    "collections": [
      "كتاب ابن السني"
    ],
    "grades": [
      {
        "rank": "isnad-sahih",
        "scholar": "النووي",
        "quote": "بإسناد صحيح",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 20,
          "url": "https://shamela.ws/book/1956/18",
          "report": 38
        }
      },
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "فإن الشطر الثاني الذي اقتصر عليه من أفراد محمد بن عجلان، وهو صدوق، لكن في حفظه شيء، وخصوصًا في روايته عن المقبري، فالذي ينفرد به من قبيل الحسن",
        "citation": {
          "source": "nataij-afkar",
          "volume": 1,
          "page": 113,
          "url": "https://shamela.ws/book/30108/122"
        }
      }
    ],
    "occasionQuote": "إذَا اسْتَيْقَظَ أَحَدُكُمْ فَلْيَقُلْ"
  },
  {
    "id": "waking-night-tens",
    "occasions": [
      "waking"
    ],
    "content": {
      "kind": "text",
      "text": "كَبَّرَ عَشْرًا، وحَمِدَ عَشْرًا، وقَالَ: سُبْحان الله وبِحَمْدِهِ عَشْرًا، وقَالَ: سبحان القُدُوس عَشْرًا، وَاسْتَغْفَرَ عَشْرًا، وَهَلَّل عَشْرًا، ثُمَّ قالَ: اللَّهُمَّ إِني أعُوذُ بِكَ مِنْ ضِيقِ الدنيا وضِيقِ يَوْمِ القِيامَة عَشْرًا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 20,
      "url": "https://shamela.ws/book/1956/18",
      "report": 41
    },
    "collections": [
      "سنن أبي داود"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه أبو داود هكذا",
        "citation": {
          "source": "nataij-afkar",
          "volume": 1,
          "page": 120,
          "url": "https://shamela.ws/book/30108/131"
        }
      }
    ],
    "occasionQuote": "إذا هَبَّ منَ اللَّيْلِ",
    "steps": [
      {
        "count": 10,
        "quote": "كَبَّرَ عَشْرًا"
      },
      {
        "count": 10,
        "quote": "وحَمِدَ عَشْرًا"
      },
      {
        "count": 10,
        "quote": "وقَالَ: سُبْحان الله وبِحَمْدِهِ عَشْرًا"
      },
      {
        "count": 10,
        "quote": "وقَالَ: سبحان القُدُوس عَشْرًا"
      },
      {
        "count": 10,
        "quote": "وَاسْتَغْفَرَ عَشْرًا"
      },
      {
        "count": 10,
        "quote": "وَهَلَّل عَشْرًا"
      },
      {
        "count": 10,
        "quote": "ثُمَّ قالَ: اللَّهُمَّ إِني أعُوذُ بِكَ مِنْ ضِيقِ الدنيا وضِيقِ يَوْمِ القِيامَة عَشْرًا"
      }
    ]
  },
  {
    "id": "waking-night-forgive",
    "occasions": [
      "waking"
    ],
    "content": {
      "kind": "text",
      "text": "لا إلهَ إِلاَّ أنْتَ سُبْحانَكَ اللَّهُمَّ أسْتَغْفِرُكَ لِذَنْبِي، وأسألُكَ رَحْمَتَكَ، اللَّهُمَّ زِدْنِي عِلْمًا ولا تزغ قلبي بعد إذ هديتني، وَهَبْ لِي مِنْ لَدُنْكَ رَحْمَةً إنَّكَ أنت الوهاب"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 20,
      "url": "https://shamela.ws/book/1956/18",
      "report": 42
    },
    "collections": [
      "سنن أبي داود"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه النسائي في الكبرى عن عبيد الله بن فضالة، عن المقرئ",
        "citation": {
          "source": "nataij-afkar",
          "volume": 1,
          "page": 118,
          "url": "https://shamela.ws/book/30108/128"
        }
      }
    ],
    "occasionQuote": "كان إذا استيقظ من الليل قالَ"
  },
  {
    "id": "prayer-peace",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ أنْتَ السَّلامُ وَمِنْكَ السَّلامُ، تَبارَكْتَ يا ذَا الجَلالِ وَالإِكْرامِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 71,
      "url": "https://shamela.ws/book/1956/69",
      "report": 183
    },
    "collections": [
      "صحيح مسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 252,
          "url": "https://shamela.ws/book/30108/827"
        }
      }
    ],
    "occasionQuote": "إذا انصرف من صلاته"
  },
  {
    "id": "prayer-giving",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "لا إلهَ إِلاَّ اللَّهُ وَحْدَهُ لا شَريكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ على كُلّ شئ قَدِيرٌ، اللَّهُمَّ لا مانِعَ لِمَا أعْطَيْتَ، وَلاَ معطي لما مَنَعْتَ، وَلا يَنْفَعُ ذا الجد مِنْكَ الجَدُّ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 71,
      "url": "https://shamela.ws/book/1956/69",
      "report": 184
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 256,
          "url": "https://shamela.ws/book/30108/832"
        }
      }
    ],
    "occasionQuote": "إذا فَرَغ من الصلاة وسلّم"
  },
  {
    "id": "prayer-help",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ أعِنِّي على ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبادَتِكَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 73,
      "url": "https://shamela.ws/book/1956/71",
      "report": 192
    },
    "collections": [
      "سنن أبي داود",
      "النسائي"
    ],
    "grades": [
      {
        "rank": "isnad-sahih",
        "scholar": "النووي",
        "quote": "بإسناد صحيح",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 73,
          "url": "https://shamela.ws/book/1956/71",
          "report": 192
        }
      },
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 297,
          "url": "https://shamela.ws/book/30108/879"
        }
      }
    ],
    "occasionQuote": "فِي دُبُرِ كُلّ صَلاةٍ"
  },
  {
    "id": "prayer-ibn-zubayr",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "لا إلهَ إِلاَّ اللَّهُ وَحدَهُ لا شَريكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ على كُلّ شئ قَدِيرٌ، لا حَوْلَ وَلاَ قُوَّةَ إِلاَّ باللَّهِ، لا إِلهَ إِلاَّ الله وَلاَ نَعْبُدُ إِلاَّ إيَّاهُ لَهُ النِّعْمَةُ ولَهُ الفَضْلُ، وَلَهُ الثَّناءُ الحَسَنُ، لا إلهَ إِلاَّ الله مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الكافِرُونَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 71,
      "url": "https://shamela.ws/book/1956/69",
      "report": 185
    },
    "collections": [
      "صحيح مسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح، أخرجه مسلم عن يعقوب بن إبراهيم",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 264,
          "url": "https://shamela.ws/book/30108/841"
        }
      }
    ],
    "occasionQuote": "دُبُرَ كُلّ صَلاةٍ حين يسلم",
    "noteQuote": "قال ابن الزبير: وكان رسول الله ﷺ يهلّل بهنّ دُبُرَ كُلِّ صَلاةٍ"
  },
  {
    "id": "prayer-after-prayers",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "ثَلاثًا وَثَلاثِينَ تَسْبِيحَةً، وَثَلاثًا وَثَلاثِينَ تَحْمِيدَةً، وأرْبعًا وَثَلاثِينَ تَكْبِيرةً"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 72,
      "url": "https://shamela.ws/book/1956/70",
      "report": 187
    },
    "collections": [
      "صحيح مسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح، أخرجه مسلم عن نصر بن علي",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 268,
          "url": "https://shamela.ws/book/30108/846"
        }
      }
    ],
    "occasionQuote": "دُبُرَ كُلّ صَلاةٍ مَكْتُوبَةٍ",
    "steps": [
      {
        "count": 33,
        "quote": "ثَلاثًا وَثَلاثِينَ تَسْبِيحَةً"
      },
      {
        "count": 33,
        "quote": "وَثَلاثًا وَثَلاثِينَ تَحْمِيدَةً"
      },
      {
        "count": 34,
        "quote": "وأرْبعًا وَثَلاثِينَ تَكْبِيرةً"
      }
    ],
    "virtueQuote": "لاَ يَخِيبُ قائِلُهُنَّ أوْ فاعِلُهُنَّ"
  },
  {
    "id": "prayer-cowardice",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الجُبْنِ، وَأعُوذُ بِكَ أنْ أُرَدَّ إلى أَرْذَلِ العمُرِ، وأعُوذُ بِكَ مِنْ فتْنَةِ الدُّنْيا وأعُوذُ بِكَ منْ عَذَابِ القَبْرِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 72,
      "url": "https://shamela.ws/book/1956/70",
      "report": 189
    },
    "collections": [
      "صحيح البخاري"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح، أخرجه البخاري في باب التعوذ من الجبن من كتاب الجهاد",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 280,
          "url": "https://shamela.ws/book/30108/860"
        }
      }
    ],
    "occasionQuote": "كان يتعوّذ دُبُرَ الصلاة بهؤلاء الكلماتِ"
  },
  {
    "id": "prayer-three-refuges",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "quran",
      "ranges": [
        {
          "surah": 112,
          "from": 1,
          "to": 4
        },
        {
          "surah": 113,
          "from": 1,
          "to": 5
        },
        {
          "surah": 114,
          "from": 1,
          "to": 6
        }
      ]
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 73,
      "url": "https://shamela.ws/book/1956/71",
      "report": 191
    },
    "collections": [
      "سنن أبي داود",
      "الترمذي",
      "النسائي"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح، أخرجه أحمد عن المقرئ",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 290,
          "url": "https://shamela.ws/book/30108/871"
        }
      }
    ],
    "occasionQuote": "أمرني رسول الله ﷺ أن أقرأ بالمعوّذتين دُبُرَ كُلّ صَلاةٍ"
  },
  {
    "id": "prayer-disbelief-poverty",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إني أعُوذُ بِكَ مِنَ الكُفْرِ وَالفَقْرِ وَعَذَابِ القَبْرِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 74,
      "url": "https://shamela.ws/book/1956/72",
      "report": 197
    },
    "collections": [],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه أحمد أيضًا وابن أبي شيبة جميعًا عن وكيع عن عثمان الشحام",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 309,
          "url": "https://shamela.ws/book/30108/892"
        }
      }
    ],
    "occasionQuote": "كان يقول في دُبر الصلاة"
  },
  {
    "id": "maghrib-fajr-refuge-fire",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ أجِرْنِي مِنَ النَّارِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 75,
      "url": "https://shamela.ws/book/1956/73",
      "report": 201
    },
    "collections": [
      "سنن أبي داود"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه أبو داود عن أبي النضر إسحاق بن إبراهيم",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 326,
          "url": "https://shamela.ws/book/30108/911"
        }
      }
    ],
    "occasionQuote": "إذَا انْصَرَفْتَ مِنْ صَلاةِ المَغْرِبِ فَقُلِ",
    "repeat": {
      "count": 7,
      "quote": "سَبْعَ مَرَّاتٍ",
      "scope": "whole-selection"
    },
    "instructionQuote": "وإذَا صَلَّيْتَ الصُّبْحَ فَقُلْ كذَلِكَ",
    "virtueQuote": "فإنَّكَ إذَا قُلْتَ ذلكَ ثُمَّ مُتَّ مِنْ لَيْلَتِكَ كُتِبَ لَكَ جِوَارٌ مِنْها",
    "promiseThrough": "فإنَّكَ إنْ مُتَّ مِنْ يَوْمِكَ كُتِبَ لَكَ جِوَارٌ مِنْها"
  },
  {
    "id": "fajr-knowledge",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إني أسألُكَ عِلْمًا نافِعًا، وعَمَلًا مُتَقَبَّلًا، وَرِزْقًا طَيِّبًا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 75,
      "url": "https://shamela.ws/book/1956/73",
      "report": 202
    },
    "collections": [
      "مسند الإِمام أحمد",
      "سنن ابن ماجه",
      "كتاب ابن السني"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه أحمد عن روح بن عبادة ومحمد بن جعفر كلاهما عن شعبة",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 330,
          "url": "https://shamela.ws/book/30108/916"
        }
      }
    ],
    "occasionQuote": "كان رسول الله ﷺ إذا صلى الصبح قال"
  },
  {
    "id": "morning-evening-protection",
    "occasions": [
      "morning",
      "evening"
    ],
    "content": {
      "kind": "quran",
      "ranges": [
        {
          "surah": 112,
          "from": 1,
          "to": 4
        },
        {
          "surah": 113,
          "from": 1,
          "to": 5
        },
        {
          "surah": 114,
          "from": 1,
          "to": 6
        }
      ]
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 77,
      "url": "https://shamela.ws/book/1956/75",
      "report": 207
    },
    "collections": [
      "سنن أبي داود",
      "الترمذي",
      "النسائي"
    ],
    "grades": [
      {
        "rank": "hasan-sahih",
        "scholar": "الترمذي",
        "quote": "قال الترمذي: حديث حسن صحيح.",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 77,
          "url": "https://shamela.ws/book/1956/75",
          "report": 207
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "حِينَ تُمْسِي وَحِينَ تُصْبِحُ",
    "repeat": {
      "count": 3,
      "quote": "ثَلاثَ مَرَّاتٍ",
      "scope": "whole-selection"
    },
    "virtueQuote": "تَكْفِيكَ مِنْ كُلّ شئ"
  },
  {
    "id": "morning-by-you",
    "occasions": [
      "morning"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ بِكَ أصْبَحْنا وَبِكَ أمْسَيْنا، وَبِكَ نَحْيا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 77,
      "url": "https://shamela.ws/book/1956/75",
      "report": 208
    },
    "collections": [
      "سنن أبي داود",
      "الترمذي",
      "ابن ماجه"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "الترمذي",
        "quote": "قال الترمذي: حديث حسن.",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 77,
          "url": "https://shamela.ws/book/1956/75",
          "report": 208
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إذا أصبح"
  },
  {
    "id": "evening-by-you",
    "occasions": [
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ بِكَ أمْسَيْنا، وَبِكَ نَحْيا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 77,
      "url": "https://shamela.ws/book/1956/75",
      "report": 208
    },
    "collections": [
      "سنن أبي داود",
      "الترمذي",
      "ابن ماجه"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "الترمذي",
        "quote": "قال الترمذي: حديث حسن.",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 77,
          "url": "https://shamela.ws/book/1956/75",
          "report": 208
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "وإذا أمسى"
  },
  {
    "id": "morning-evening-sleep-creator",
    "occasions": [
      "morning",
      "evening",
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ فَاطِرَ السَّمَوَاتِ والأرض، عالم الغيب وَالشَّهَادَةِ رَبَّ كُلِّ شئ ومليكه، أشْهَدُ أنْ لا إِلهَ إِلاَّ أنْتَ، أعوذ بك من شر نفسي وَشَرِّ الشَّيْطانِ وَشِرْكِهِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 78,
      "url": "https://shamela.ws/book/1956/76",
      "report": 212
    },
    "collections": [
      "سنن أبي داود",
      "الترمذي"
    ],
    "grades": [
      {
        "rank": "hasan-sahih",
        "scholar": "الترمذي",
        "quote": "قال الترمذي: حديث حسن صحيح.",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 78,
          "url": "https://shamela.ws/book/1956/76",
          "report": 212
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "قُلْها إذَا أصْبَحْتَ وَإذَا أمْسَيْتَ وَإذَا أخَذْتَ مَضْجَعَكَ"
  },
  {
    "id": "morning-evening-name",
    "occasions": [
      "morning",
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "بِسْمِ اللَّهِ الَّذي لاَ يَضُرُّ مَعَ اسْمِهِ شئ فِي الأرْضِ وَلا في السَّماءِ وَهُوَ السَّمِيعُ العَلِيم"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 78,
      "url": "https://shamela.ws/book/1956/76",
      "report": 213
    },
    "collections": [
      "سنن أبي داود",
      "الترمذي"
    ],
    "grades": [
      {
        "rank": "hasan-sahih",
        "scholar": "الترمذي",
        "quote": "قال الترمذي: هذا حديث حسن صحيح",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 78,
          "url": "https://shamela.ws/book/1956/76",
          "report": 213
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "في صَباحِ كُلّ يَوْمٍ وَمَساءِ كل ليلة",
    "repeat": {
      "count": 3,
      "quote": "ثَلاثَ مَرَّاتٍ",
      "scope": "whole-selection"
    },
    "virtueQuote": "لَمْ يَضُرَّه شئ"
  },
  {
    "id": "morning-evening-wellbeing",
    "occasions": [
      "morning",
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إني أسألُكَ العافِيَةَ فِي الدُّنْيَا والآخِرَةِ، اللَّهُمَّ إني أسألُكَ العَفْوَ وَالعَافِيَةَ في دِيني وَدُنْيَايَ وأهْلِي ومَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وآمِنْ رَوْعاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْن يَدَيَّ ومِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمالِي، وَمِنْ فَوْقِي، وأعُوذُ بِعَظَمَتِكَ أنْ أُغْتالَ مِنْ تَحْتِي"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 80,
      "url": "https://shamela.ws/book/1956/78",
      "report": 217
    },
    "collections": [
      "سنن أبي داود",
      "النسائي",
      "ابن ماجه"
    ],
    "grades": [
      {
        "rank": "isnad-sahih",
        "scholar": "الحاكم أبو عبد الله",
        "quote": "قال الحاكم أبو عبد الله: هذا حديث صحيح الإِسناد",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 80,
          "url": "https://shamela.ws/book/1956/78",
          "report": 217
        },
        "reportedBy": "النووي"
      },
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن غريب لا نعرفه إلا من حديث عبادة بهذا السند.",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 382,
          "url": "https://shamela.ws/book/30108/976"
        }
      }
    ],
    "occasionQuote": "حين يُمسي وحين يُصبح"
  },
  {
    "id": "morning-evening-master-forgiveness",
    "occasions": [
      "morning",
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ أنْتَ رَبِّي لا إِلهَ إِلاَّ أنْتَ، خَلَقْتَنِي وأنا عَبْدُكَ وأنا على عَهْدِكَ وَوَعْدِكَ ما اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرّ مَا صَنَعْتُ، أبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأبُوءُ بِذَنبي فاغْفِرْ لي فإنَّه لا يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 76,
      "url": "https://shamela.ws/book/1956/74",
      "report": 205
    },
    "collections": [
      "صحيح البخاري"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري",
        "quote": "صحيح البخاري",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 76,
          "url": "https://shamela.ws/book/1956/74",
          "report": 205
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إذا قال ذلك حين يُمسي فمات من ليلته دخل الجنة، أو كانَ من أهل الجنة، وإذا قال ذلك حين يُصبح فَمَاتَ مِنْ يَوْمِهِ ... مثله",
    "virtueQuote": "دخل الجنة، أو كانَ من أهل الجنة",
    "noteQuote": "سَيِّدُ الاسْتِغْفَارِ"
  },
  {
    "id": "morning-evening-hundred-praise",
    "occasions": [
      "morning",
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "سُبْحانَ اللَّهِ وبحمده"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 76,
      "url": "https://shamela.ws/book/1956/74",
      "report": 206
    },
    "collections": [
      "صحيح مسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح، أخرجه مسلم والترمذي",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 343,
          "url": "https://shamela.ws/book/30108/931"
        }
      }
    ],
    "occasionQuote": "مَنْ قالَ حِينَ يُصْبحُ وَحِينَ يُمْسِي",
    "repeat": {
      "count": 100,
      "quote": "مائة مَرَّةٍ",
      "scope": "whole-selection"
    },
    "virtueQuote": "لَمْ يأْتِ أحَدٌ يَوْمَ القِيامَةِ بأفْضَلَ مِمَّا جاءَ بِهِ إِلاَّ أحَدٌ قالَ مثْلَ ما قالَ أوْ زَادَ عليه"
  },
  {
    "id": "evening-kingdom",
    "occasions": [
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "أمْسَيْنا وأمْسَى المُلْكُ لِلَّهِ، والحَمْدُ لِلَّهِ، لا إِلهَ إِلاَّ الله وحده لا شريك له لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ على كُلّ شئ قَديرٌ، رَبّ أسألُكَ خَيْرَ ما فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَها وأعُوذ بِكَ مِنْ شَرّ ما في هَذِهِ اللَّيْلَةِ وَشَرّ مَا بَعْدَهَا، رَبّ أَعُوذُ بِكَ مِنَ الكَسَل وَسُوءِ الكِبَرِ، أعُوذُ بِكَ مِنْ عَذَابٍ في النَّارِ وَعَذَابٍ في القَبْرِ",
      "parts": [
        "أمْسَيْنا وأمْسَى المُلْكُ لِلَّهِ، والحَمْدُ لِلَّهِ، لا إِلهَ إِلاَّ الله وحده لا شريك له",
        "لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ على كُلّ شئ قَديرٌ، رَبّ أسألُكَ خَيْرَ ما فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَها وأعُوذ بِكَ مِنْ شَرّ ما في هَذِهِ",
        "اللَّيْلَةِ وَشَرّ مَا بَعْدَهَا، رَبّ أَعُوذُ بِكَ مِنَ الكَسَل وَسُوءِ الكِبَرِ، أعُوذُ بِكَ مِنْ عَذَابٍ في النَّارِ وَعَذَابٍ في القَبْرِ"
      ]
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 77,
      "url": "https://shamela.ws/book/1956/75",
      "report": 210
    },
    "collections": [
      "صحيح مسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح، أخرجه مسلم والنسائي",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 355,
          "url": "https://shamela.ws/book/30108/944"
        }
      }
    ],
    "occasionQuote": "كان النبي ﷺ إذا أمسى قال",
    "noteQuote": "قال الراوي: أراه قال"
  },
  {
    "id": "evening-perfect-words",
    "occasions": [
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "أعُوذُ بكلمات الله التامات من شر ما خَلَقَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 78,
      "url": "https://shamela.ws/book/1956/76",
      "report": 211
    },
    "collections": [
      "صحيح مسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح، أخرجه مسلم عن أبي الطاهر",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 356,
          "url": "https://shamela.ws/book/30108/945"
        }
      }
    ],
    "occasionQuote": "لَوْ قُلْتَ حِينَ أمْسَيْتَ",
    "virtueQuote": "لَمْ تَضُرَّكَ"
  },
  {
    "id": "evening-pleased",
    "occasions": [
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "رَضِيتُ بالله رَبًّا، وبالإسلام دينا، وبمحمد ﷺ نَبِيًّا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 79,
      "url": "https://shamela.ws/book/1956/77",
      "report": 214
    },
    "collections": [
      "كتاب الترمذي"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه الترمذي",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 371,
          "url": "https://shamela.ws/book/30108/963"
        }
      }
    ],
    "occasionQuote": "مَنْ قالَ حِينَ يُمْسِي",
    "virtueQuote": "كانَ حَقًّا على الله تعالى أنْ يُرْضِيَهُ",
    "fixes": [
      {
        "printed": "رَبًَّا",
        "reads": "رَبًّا",
        "quote": "رَضِيتُ بالله رَبًّا",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 18,
          "url": "https://shamela.ws/book/1956/16",
          "report": 29
        }
      },
      {
        "printed": "نَبِيًَّا",
        "reads": "نَبِيًّا",
        "quote": "نبيًّا",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 79,
          "url": "https://shamela.ws/book/1956/77",
          "report": 214
        }
      }
    ]
  },
  {
    "id": "morning-bear-witness",
    "occasions": [
      "morning"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إِنِّي أصْبَحْتُ أُشْهِدُكَ وأُشْهِدُ حَمَلَةَ عَرْشِكَ وَمَلائِكَتَكَ وَجَمِيعَ خَلْقِكَ أنَّكَ أنتَ الله الذي لا إِلهَ إِلاَّ أنْتَ، وأنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 79,
      "url": "https://shamela.ws/book/1956/77",
      "report": 215
    },
    "collections": [
      "سنن أبي داود"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن غريب، أخرجه أبو داود",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 375,
          "url": "https://shamela.ws/book/30108/968"
        }
      }
    ],
    "occasionQuote": "مَن قالَ حينَ يُصْبحُ أوْ يُمْسِي",
    "repeat": {
      "count": 4,
      "quote": "فإنْ قالَهَا أَرْبَعًا",
      "scope": "whole-selection"
    },
    "virtueQuote": "أعْتَقَ اللَّهُ رُبُعَهُ مِنَ النَّارِ، فَمَنْ قَالَهَا مَرَّتَيْنِ أعْتَقَ اللَّهُ نصْفَهُ مِنَ النَّار، وَمَنْ قَالَها ثَلاثًا أَعْتَقَ الله ثَلاثَةَ أرْبَاعِهِ، فإنْ قالَهَا أَرْبَعًا أعْتَقَه اللَّهُ تَعالى مِنَ النَّارِ"
  },
  {
    "id": "morning-thanks",
    "occasions": [
      "morning"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ ما أصْبَحَ بِي مِنْ نِعْمَةٍ فَمِنْكَ وَحْدَكَ لا شَرِيكَ لَكَ، لَكَ الحَمْدُ وَلَكَ الشُّكْرُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 79,
      "url": "https://shamela.ws/book/1956/77",
      "report": 216
    },
    "collections": [
      "سنن أبي داود"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه النسائي في الكبرى",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 380,
          "url": "https://shamela.ws/book/30108/974"
        }
      }
    ],
    "occasionQuote": "مَنْ قالَ حِينَ يُصْبحُ",
    "virtueQuote": "فَقَدْ أدَّى شُكْرَ يَوْمِهِ"
  },
  {
    "id": "morning-evening-oneness",
    "occasions": [
      "morning",
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "لا إلهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَريكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ على كُلّ شئ قَدِيرٌ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 80,
      "url": "https://shamela.ws/book/1956/78",
      "report": 219
    },
    "collections": [
      "سنن أبي داود",
      "ابن ماجه"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح، أخرجه أحمد",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 386,
          "url": "https://shamela.ws/book/30108/981"
        }
      }
    ],
    "occasionQuote": "مَنْ قالَ إِذَا أصْبَحَ",
    "instructionQuote": "وَإنْ قَالَهَا إِذَا أمْسَى كانَ له مِثْلُ ذلكَ حتى يصبح",
    "virtueQuote": "كانَ لَهُ عِدْلُ رَقَبَةٍ مِنْ وَلَدِ إسْمَاعِيلَ ﷺ، وكُتِبَ لَهُ عَشْرُ حَسَنَاتٍ، وَحُطَّ عَنْهُ عَشْرُ سَيِّئاتٍ، وَرُفِعَ لَهُ عَشْرُ دَرَجاتٍ، وكانَ فِي حِرْزٍ مِنَ الشَّيْطانِ حتى يُمْسِيَ",
    "promiseThrough": "وَإنْ قَالَهَا إِذَا أمْسَى كانَ له مِثْلُ ذلكَ حتى يصبح"
  },
  {
    "id": "morning-evening-wellness",
    "occasions": [
      "morning",
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ عافِني فِي بَدَني، اللَّهُمَّ عافِنِي في سَمْعِي، اللَّهُمَّ عافِني في بَصَري، اللَّهُمَّ إني أعُوذُ بِكَ مِنَ الكُفْرِ وَالفَقْرِ، اللَّهُمَّ إني أعُوذُ بِكَ مِنْ عَذَابِ القَبرِ، لا إِلهَ إِلاَّ أنْتَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 81,
      "url": "https://shamela.ws/book/1956/79",
      "report": 221
    },
    "collections": [
      "سنن أبي داود"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه أبو داود والنسائي",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 390,
          "url": "https://shamela.ws/book/30108/986"
        }
      }
    ],
    "occasionQuote": "إني أسمعك تدعو كلّ غداة",
    "instructionQuote": "تعيدها حين تصبح ثلاثًا، وثلاثًا حين تُمسي",
    "noteQuote": "إني سمعتُ رسولَ الله ﷺ يدعو بهنّ",
    "fixes": [
      {
        "printed": "أعُوذَ بِكَ مِنْ عَذَابِ",
        "reads": "أعُوذُ بِكَ مِنْ عَذَابِ",
        "quote": "اللَّهُمَّ إني أعُوذُ بِكَ مِنْ عَذَابِ القَبْرِ",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 68,
          "url": "https://shamela.ws/book/1956/66",
          "report": 174
        }
      }
    ]
  },
  {
    "id": "morning-fitra",
    "occasions": [
      "morning"
    ],
    "content": {
      "kind": "text",
      "text": "أصْبَحْنَا على فِطْرَةِ الإِسْلامِ، وكَلِمَةِ الإِخْلاصِ، وَدِيْنِ نبِيِّنا مُحَمَّدٍ ﷺ، وَمِلَّةِ إِبْرَاهِيمَ ﷺ حَنِيفًا مُسْلِمًا ومَا أنا مِنَ المُشْرِكِينَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 82,
      "url": "https://shamela.ws/book/1956/80",
      "report": 225
    },
    "collections": [
      "كتاب ابن السني"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه ابن السني",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 401,
          "url": "https://shamela.ws/book/30108/998"
        }
      }
    ],
    "occasionQuote": "كان رسول الله ﷺ إذا أصبح قال",
    "fixes": [
      {
        "printed": "نبِيِّا",
        "reads": "نبِيِّنا",
        "quote": "ودين نبيّنا محمد",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 82,
          "url": "https://shamela.ws/book/1956/80",
          "report": 225
        }
      }
    ]
  },
  {
    "id": "morning-evening-living",
    "occasions": [
      "morning",
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "يا حَيُّ يَا قَيُّومُ بِكَ أسْتَغِيثُ فأصْلِحْ لي شأنِي كُلَّهُ وَلاَ تَكِلْني إلى نَفْسِي طَرْفَةَ عَيْنِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 83,
      "url": "https://shamela.ws/book/1956/81",
      "report": 230
    },
    "collections": [],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن غريب، أخرجه النسائي",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 407,
          "url": "https://shamela.ws/book/30108/1005"
        }
      }
    ],
    "occasionQuote": "تَقُولِينَ إذَا أصْبَحْتِ وَإذَا أمْسَيْتِ"
  },
  {
    "id": "morning-knowledge",
    "occasions": [
      "morning"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إني أسألُكَ عِلْمًا نافعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 83,
      "url": "https://shamela.ws/book/1956/81",
      "report": 232
    },
    "collections": [
      "سنن ابن ماجه",
      "كتاب ابن السني"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه ابن السني عن أبي يعلى",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 411,
          "url": "https://shamela.ws/book/30108/1010"
        }
      }
    ],
    "occasionQuote": "كان إذا أصبح قال"
  },
  {
    "id": "sleep-life",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "باسْمِكَ اللَّهُمَّ أحْيا وأمُوت"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 89,
      "url": "https://shamela.ws/book/1956/87",
      "report": 251
    },
    "collections": [
      "صحيح البخاري",
      "صحيح مسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح",
        "citation": {
          "source": "nataij-afkar",
          "volume": 1,
          "page": 109,
          "url": "https://shamela.ws/book/30108/117"
        }
      }
    ],
    "occasionQuote": "إذا أوى إلى فراشه"
  },
  {
    "id": "sleep-thirty-three",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "فَسَبِّحَا ثَلَاثًا وَثَلَاثِينَ، وَاحْمَدَا ثَلَاثًا وَثَلَاثِينَ، وَكَبِّرَا أَرْبَعًا وَثَلَاثِينَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 89,
      "url": "https://shamela.ws/book/1956/87",
      "report": 252
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 30,
          "url": "https://shamela.ws/book/30108/1076"
        }
      }
    ],
    "occasionQuote": "إِذَا أَخَذْتُمَا مَضَاجِعَكُمَا أَوْ أَوَيْتُمَا إِلَى فِرَاشِكُمَا",
    "steps": [
      {
        "count": 33,
        "quote": "فَسَبِّحَا ثَلَاثًا وَثَلَاثِينَ"
      },
      {
        "count": 33,
        "quote": "وَاحْمَدَا ثَلَاثًا وَثَلَاثِينَ"
      },
      {
        "count": 34,
        "quote": "وَكَبِّرَا أَرْبَعًا وَثَلَاثِينَ"
      }
    ],
    "sahih": {
      "book": "bukhari",
      "n": 5361,
      "shamela": 8004,
      "also": [
        {
          "book": "muslim",
          "n": 2727,
          "shamela": 6848
        },
        {
          "book": "bukhari",
          "n": 3705,
          "shamela": 5634
        },
        {
          "book": "bukhari",
          "n": 3113,
          "shamela": 4924
        },
        {
          "book": "bukhari",
          "n": 5362,
          "shamela": 8006
        },
        {
          "book": "muslim",
          "n": 2728,
          "shamela": 6851
        }
      ],
      "variants": [
        {
          "book": "bukhari",
          "n": 6318,
          "shamela": 9473,
          "quote": "فَكَبِّرَا ثَلَاثًا وَثَلَاثِينَ، وَسَبِّحَا ثَلَاثًا وَثَلَاثِينَ، وَاحْمَدَا ثَلَاثًا وَثَلَاثِينَ",
          "differs": "فَكَبِّرَا ثَلَاثًا وَثَلَاثِينَ"
        },
        {
          "book": "bukhari",
          "n": 6318,
          "shamela": 9473,
          "quote": "وَعَنْ شُعْبَةَ، عَنْ خَالِدٍ، عَنِ ابْنِ سِيرِينَ قَالَ: التَّسْبِيحُ أَرْبَعٌ وَثَلَاثُونَ.",
          "lead": "وَعَنْ شُعْبَةَ، عَنْ خَالِدٍ، عَنِ ابْنِ سِيرِينَ قَالَ: ",
          "differs": "التَّسْبِيحُ أَرْبَعٌ وَثَلَاثُونَ"
        },
        {
          "book": "bukhari",
          "n": 5362,
          "shamela": 8006,
          "quote": "ثُمَّ قَالَ سُفْيَانُ: إِحْدَاهُنَّ أَرْبَعٌ وَثَلَاثُونَ",
          "lead": "ثُمَّ قَالَ سُفْيَانُ: ",
          "differs": "إِحْدَاهُنَّ أَرْبَعٌ وَثَلَاثُونَ"
        }
      ],
      "judgment": {
        "scholar": "ابن حجر العسقلاني",
        "quote": "هي رواية جميع من ذكرته",
        "about": "رواية التكبير أربعًا وثلاثين",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 31,
          "url": "https://shamela.ws/book/30108/1077"
        }
      }
    }
  },
  {
    "id": "sleep-side",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "باسْمِكَ رَبي وَضَعْتُ جَنْبِي وَبِكَ أرفعه، إن أمسكت نَفْسِي فارْحَمْها، وَإِنْ أرْسَلْتَها فاحْفَظْها بما تَحْفَظُ بِهِ عِبادَكَ الصَّالِحينَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 89,
      "url": "https://shamela.ws/book/1956/87",
      "report": 253
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 35,
          "url": "https://shamela.ws/book/30108/1082"
        }
      }
    ],
    "occasionQuote": "إذَا أوَى أحَدُكُمْ إلى فِرَاشِهِ",
    "instructionQuote": "فَلْيَنْفُضْ فِرَاشَهُ بِدَاخلَةِ إِزَارِهِ"
  },
  {
    "id": "sleep-surrender",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ أسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أمْرِي إِلَيْكَ، وَألجأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةَ وَرَهْبَةً إِلَيْكَ لا ملجأ وَلا منجا مِنْكَ إِلاَّ إِليْكَ، آمَنْتُ بِكِتابِكَ الَّذي أنْزَلْتَ، وَنَبِيِّكَ الَّذي أَرْسَلْتَ."
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 90,
      "url": "https://shamela.ws/book/1956/88",
      "report": 257
    },
    "collections": [
      "الصحيحين"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 45,
          "url": "https://shamela.ws/book/30108/1092"
        }
      }
    ],
    "occasionQuote": "إذَا أتَيْتَ مَضْجَعَكَ",
    "instructionQuote": "واجْعَلْهُنَّ آخِرَ ما تَقُولُ",
    "virtueQuote": "فإنْ مِتَّ مِتَّ على الفِطْرَةِ"
  },
  {
    "id": "sleep-fed",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "الحَمْدُ لِلَّهِ الَّذي أطْعَمَنا وَسَقَانا وكَفانا وآوَانا، فَكَمْ مِمَّنْ لا كافِيَ لَهُ، وَلا مُؤْوِيَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 91,
      "url": "https://shamela.ws/book/1956/89",
      "report": 262
    },
    "collections": [
      "صحيح مسلم",
      "سنن أبي داود",
      "الترمذي"
    ],
    "grades": [
      {
        "rank": "hasan-sahih",
        "scholar": "الترمذي",
        "quote": "قال الترمذي: حديث حسن صحيح.",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 91,
          "url": "https://shamela.ws/book/1956/89",
          "report": 262
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إذا أوى إلى فراشه"
  },
  {
    "id": "sleep-three-surahs",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "quran",
      "ranges": [
        {
          "surah": 112,
          "from": 1,
          "to": 4
        },
        {
          "surah": 113,
          "from": 1,
          "to": 5
        },
        {
          "surah": 114,
          "from": 1,
          "to": 6
        }
      ]
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 90,
      "url": "https://shamela.ws/book/1956/88",
      "report": 255
    },
    "collections": [],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري",
        "quote": "أخرجه البخاري وأبو داود والترمذي والنسائي جميعًا عن قتيبة",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 40,
          "url": "https://shamela.ws/book/30108/1087"
        },
        "reportedBy": "ابن حجر العسقلاني"
      }
    ],
    "occasionQuote": "ثم نفث فيهما وقرأ فيهما",
    "repeat": {
      "count": 3,
      "quote": "يفعل ذلك ثلاثَ مرّاتٍ",
      "scope": "whole-selection"
    },
    "instructionQuote": "ثُم مسح بهما ما استطاع من جسده، يبدأ بهما على رأسه ووجهه، وما أقبل من جسده"
  },
  {
    "id": "sleep-baqarah-end",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "quran",
      "ranges": [
        {
          "surah": 2,
          "from": 285,
          "to": 286
        }
      ]
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 90,
      "url": "https://shamela.ws/book/1956/88",
      "report": 256
    },
    "collections": [
      "الصحيحين"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "الصحيحين",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 90,
          "url": "https://shamela.ws/book/1956/88",
          "report": 256
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "مَنْ قَرأ بِهِما في لَيْلَةٍ",
    "virtueQuote": "كَفَتاهُ"
  },
  {
    "id": "sleep-kursi",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "quran",
      "ranges": [
        {
          "surah": 2,
          "from": 255,
          "to": 255
        }
      ]
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 90,
      "url": "https://shamela.ws/book/1956/88",
      "report": 258
    },
    "collections": [
      "صحيح البخاري"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح، أخرجه البخاري",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 47,
          "url": "https://shamela.ws/book/30108/1094"
        }
      }
    ],
    "occasionQuote": "إذا أويتَ إلى فراشِكَ فاقرأ آيةَ الكرسي",
    "virtueQuote": "فإنه لن يزالَ معكَ من الله تعالى حافظ، ولا يقربَك شيطانٌ حتى تُصْبِحَ",
    "promiseThrough": "فقال النبي ﷺ: صَدَقَكَ وَهُوَ كَذُوبٌ، ذَاكَ شَيطانٌ"
  },
  {
    "id": "sleep-punishment",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ قِني عَذَابَكَ يَوْمَ تَبْعَثُ عِبادَكَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 91,
      "url": "https://shamela.ws/book/1956/89",
      "report": 259
    },
    "collections": [
      "سنن أبي داود"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن أخرجه أحمد عن عبد الصمد",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 49,
          "url": "https://shamela.ws/book/30108/1096"
        }
      }
    ],
    "occasionQuote": "كان إذا أرادَ أن يرقدَ",
    "repeat": {
      "count": 3,
      "quote": "ثَلاثَ مَرَّاتٍ",
      "scope": "whole-selection"
    },
    "instructionQuote": "وضعَ يدَه اليمنى تحتَ خدّه"
  },
  {
    "id": "sleep-lord-of-heavens",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ رَبَّ السَّمَوَاتِ وَرَبَّ الأرْضِ وَرَبَّ العَرْشِ العَظِيمِ، رَبَّنا ورب كل شئ، فالِقَ الحَبّ وَالنَّوَى، مُنَزِّل التَّوْرَاةِ وَالإِنجِيلِ وَالقُرآنِ، أعُوذُ بِكَ مِنْ شَرّ كُلّ ذِي شَرٍّ أنْتَ آخِذٌ بِنَاصِيَتِهِ، أنْتَ الأوَّلُ فَلَيْسَ قَبْلَكَ شئ، وأنْتَ الآخِرُ فَلَيْسَ بعدك شئ، وأَنْتَ الظَّاهِرُ فَلَيْسَ فوقك شئ، وأنْتَ الباطِنُ فَلَيْسَ دونك شئ، اقْضِ عَنَّا الدَّيْنَ، وأغْنِنا مِنَ الفَقْرِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 91,
      "url": "https://shamela.ws/book/1956/89",
      "report": 260
    },
    "collections": [
      "صحيح مسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح، أخرجه مسلم عن زهير بن حرب",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 56,
          "url": "https://shamela.ws/book/30108/1104"
        }
      }
    ],
    "occasionQuote": "كان يقولُ إذا أوى إلى فراشه"
  },
  {
    "id": "sleep-noble-face",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إني أعُوذُ بِوَجْهِكَ الكَرِيمِ وَكَلِماتِكَ التَّامَّة مِنْ شر ما أنت آخذ بناصيته، اللَّهُمّ أنْتَ تَكْشِفُ المَغْرَمَ والمَأثمَ، اللَّهُمَّ لا يُهْزَمُ جُنْدُكَ، وَلا يُخْلَفُ وَعْدُكَ، ولا ينفع ذا الجد مِنْكَ الجَدُّ، سُبْحانَكَ اللَّهُمَّ وَبِحَمْدِكَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 91,
      "url": "https://shamela.ws/book/1956/89",
      "report": 261
    },
    "collections": [
      "سنن أبي داود",
      "النسائي"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه أبو داود عن عباس بن عبد العظيم العنبري",
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 385,
          "url": "https://shamela.ws/book/30108/980"
        }
      }
    ],
    "occasionQuote": "كان يقول عند مضجعه"
  },
  {
    "id": "sleep-cast-out",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "بِسْمِ الله وَضَعْتُ جَنْبِي، اللَّهُمَّ اغْفِرْ لي ذَنْبِي، وأخسئ شَيْطانِي، وَفُكَّ رِهانِي، وَاجْعَلْنِي فِي النَّدِيّ الأعْلَى"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 91,
      "url": "https://shamela.ws/book/1956/89",
      "report": 263
    },
    "collections": [
      "سنن أبي داود"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه أبو داود عن جعفر بن مسافر",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 60,
          "url": "https://shamela.ws/book/30108/1109"
        }
      }
    ],
    "occasionQuote": "كان إذا أخذ مضجعه من الليل قالَ"
  },
  {
    "id": "sleep-kafirun",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "quran",
      "ranges": [
        {
          "surah": 109,
          "from": 1,
          "to": 6
        }
      ]
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 92,
      "url": "https://shamela.ws/book/1956/90",
      "report": 264
    },
    "collections": [
      "سنن أبي داود",
      "الترمذي"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، أخرجه أبو داود عن عبد الله بن محمد النفيلي",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 61,
          "url": "https://shamela.ws/book/30108/1110"
        }
      }
    ],
    "occasionQuote": "اقْرأ (قُلْ يا أيُّها الكافِرُونَ) ثُمَّ نَمْ على خاتِمَتِها",
    "virtueQuote": "فإنَّها بَرَاءَةٌ مِنَ الشِّرْكِ"
  },
  {
    "id": "sleep-created-my-soul",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ أنْتَ خَلَقْتَ نَفْسِي وأنْتَ تَتَوَفَّاها، لَكَ مَمَاتُها وَمَحْياها، إنْ أحْيَيْتَها فاحْفَظْها، وَإنْ أمَتَّها فاغْفِرْ لَهَا، اللَّهُمَّ إنِّي أسألُكَ العافِيَةَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 93,
      "url": "https://shamela.ws/book/1956/91",
      "report": 273
    },
    "collections": [
      "صحيح مسلم"
    ],
    "grades": [
      {
        "rank": "sahih",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث صحيح، أخرجه مسلم عن عقبة بن مكرم",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 71,
          "url": "https://shamela.ws/book/30108/1121"
        }
      }
    ],
    "reportFixes": [
      {
        "printed": "أن يقو",
        "reads": "أن يقول",
        "quote": "أنه أمر رجلًا إذا أخذ مضجعه أن يقول",
        "citation": {
          "source": "adhkar-nawawi-mustu",
          "volume": 1,
          "page": 173,
          "url": "https://shamela.ws/book/13566/155",
          "report": 237
        }
      },
      {
        "printed": "مضجعة",
        "reads": "مضجعه",
        "quote": "أنه أمر رجلًا إذا أخذ مضجعه أن يقول",
        "citation": {
          "source": "adhkar-nawawi-mustu",
          "volume": 1,
          "page": 173,
          "url": "https://shamela.ws/book/13566/155",
          "report": 237
        }
      }
    ],
    "occasionQuote": "أمر رجلًا إذا أخذ مضجعة",
    "noteQuote": "قال ابن عمر: سمعتها من رسول الله ﷺ"
  },
  {
    "id": "sleep-in-your-name-forgive",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ باسْمِكَ رَبي وَضَعْتُ جَنْبِي فاغْفِرْ لي ذَنْبِي"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 94,
      "url": "https://shamela.ws/book/1956/92",
      "report": 277
    },
    "collections": [],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن، ورجاله من شيخ الطبراني إلى منتهاه مصريون",
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 80,
          "url": "https://shamela.ws/book/30108/1131"
        }
      }
    ],
    "occasionQuote": "كان يقول إذا اضطجع للنوم"
  },
  {
    "id": "clothing-new-garment",
    "occasions": [
      "clothing"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ لَكَ الحَمْدُ أنْتَ كَسَوْتِنِيهِ، أسألُكَ خَيْرَهُ وَخَيْرَ ما صُنِعَ لَهُ، وأعُوذُ بِكَ مِنْ شَرِّهِ وَشَرّ ما صُنِعَ لَهُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 21,
      "url": "https://shamela.ws/book/1956/19",
      "report": 45
    },
    "collections": [
      "أبو داود",
      "الترمذي",
      "النسائي"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن",
        "citation": {
          "source": "nataij-afkar",
          "volume": 1,
          "page": 125,
          "url": "https://shamela.ws/book/30108/137"
        }
      }
    ],
    "occasionQuote": "إذا استجدّ ثوبًا"
  },
  {
    "id": "clothing-wear-it-out",
    "occasions": [
      "clothing"
    ],
    "content": {
      "kind": "text",
      "text": "أبْلِي، وأخْلِقِي"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 21,
      "url": "https://shamela.ws/book/1956/19",
      "report": 47
    },
    "collections": [
      "صحيح البخاري"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري",
        "quote": "صحيح البخاري",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 21,
          "url": "https://shamela.ws/book/1956/19",
          "report": 47
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "فألبسنيها بيده",
    "repeat": {
      "count": 2,
      "quote": "مرّتين",
      "scope": "whole-selection"
    }
  },
  {
    "id": "leaving-home-trust",
    "occasions": [
      "leaving-home"
    ],
    "content": {
      "kind": "text",
      "text": "باسْمِ اللَّهِ، تَوَكَّلْتُ على اللَّهِ، وَلاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ باللَّهِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 23,
      "url": "https://shamela.ws/book/1956/21",
      "report": 55
    },
    "collections": [
      "سنن أبي داود",
      "الترمذي",
      "النسائي"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "ابن حجر العسقلاني",
        "quote": "هذا حديث حسن",
        "citation": {
          "source": "nataij-afkar",
          "volume": 1,
          "page": 164,
          "url": "https://shamela.ws/book/30108/178"
        }
      }
    ],
    "occasionQuote": "يعني إذَا خَرَجَ مِنْ بيته",
    "virtueQuote": "يُقالُ له: هديت وكفيت ووقيت، وتَنَحَّى عَنْهُ الشَّيْطانُ"
  },
  {
    "id": "food-name-forgotten",
    "occasions": [
      "food"
    ],
    "content": {
      "kind": "text",
      "text": "بسم اللَّهِ أوَّلَهُ وآخِرَهُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 229,
      "url": "https://shamela.ws/book/1956/227",
      "report": 653
    },
    "collections": [
      "سنن أبي داود",
      "الترمذي"
    ],
    "grades": [
      {
        "rank": "hasan-sahih",
        "scholar": "الترمذي",
        "quote": "قال الترمذي: حديث حسن صحيح.",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 229,
          "url": "https://shamela.ws/book/1956/227",
          "report": 653
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "فإنْ نَسِيَ أنْ يَذْكُر اسْمَ اللَّهِ تَعالى في أوَّلِهِ فليقل",
    "instructionQuote": "إذَا أكَلَ أحَدُكُمْ فَلْيَذْكُرِ اسْمَ اللَّهِ تَعالى في أوَّلِهِ"
  },
  {
    "id": "food-praise-much",
    "occasions": [
      "food"
    ],
    "content": {
      "kind": "text",
      "text": "الحَمْدُ لِلَّهِ كَثِيرًا طَيِّبًا مُبارَكًا فِيهِ غَيْرَ مَكْفيٍّ وَلا مُوَدَّعٍ وَلا مُسْتَغْنىً عَنْهُ رَبَّنا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 235,
      "url": "https://shamela.ws/book/1956/233",
      "report": 676
    },
    "collections": [
      "صحيح البخاري"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري",
        "quote": "صحيح البخاري",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 235,
          "url": "https://shamela.ws/book/1956/233",
          "report": 676
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "كان إذا رفع مائدته قال"
  },
  {
    "id": "food-fed-me",
    "occasions": [
      "food"
    ],
    "content": {
      "kind": "text",
      "text": "الحَمْدُ لِلَّهِ الَّذِي أطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلاَ قُوَّةٍ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 236,
      "url": "https://shamela.ws/book/1956/234",
      "report": 680
    },
    "collections": [
      "سنن أبي داود",
      "الترمذي",
      "ابن ماجه"
    ],
    "grades": [
      {
        "rank": "hasan",
        "scholar": "الترمذي",
        "quote": "قال الترمذي: حديث حسن.",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 236,
          "url": "https://shamela.ws/book/1956/234",
          "report": 680
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "مَنْ أكَلَ طَعامًا فَقالَ",
    "virtueQuote": "غُفِرَ لَهُ ما تَقَدَّمَ مِنْ ذَنْبِهِ"
  },
  {
    "id": "food-bless-host",
    "occasions": [
      "food"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ بارِكْ لَهُمْ فِيما رَزَقْتَهُمْ، وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 238,
      "url": "https://shamela.ws/book/1956/236",
      "report": 685
    },
    "collections": [
      "صحيح مسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "مسلم",
        "quote": "صحيح مسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 238,
          "url": "https://shamela.ws/book/1956/236",
          "report": 685
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "فقال أبي: ادعُ اللَّهَ لنا"
  },
  {
    "id": "travel-farewell",
    "occasions": [
      "travel"
    ],
    "content": {
      "kind": "text",
      "text": "أسْتَوْدِعُ اللَّهَ دِينَكَ وأمانَتَكَ وَخَوَاتِيمَ عَمَلِكَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 218,
      "url": "https://shamela.ws/book/1956/216",
      "report": 613
    },
    "collections": [
      "الترمذي"
    ],
    "grades": [
      {
        "rank": "hasan-sahih",
        "scholar": "الترمذي",
        "quote": "قال الترمذي: هذا حديث حسن صحيح.",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 218,
          "url": "https://shamela.ws/book/1956/216",
          "report": 613
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إذا أراد سفرًا"
  },
  {
    "id": "travel-companion",
    "occasions": [
      "travel"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ أنْتَ الصَّاحِبُ فِي السَّفَرِ، والخليفة في الأهْلِ، اللَّهُمَّ إني أعُوذُ بِكَ مِنْ وعثاء السفر، وكآبة المنقلب، وَمِنْ دَعْوَةِ المَظْلُومِ، وَمِنْ سُوءِ المَنْظَرِ فِي الأهْلِ وَالمَالِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 221,
      "url": "https://shamela.ws/book/1956/219",
      "report": 621
    },
    "collections": [
      "الترمذي",
      "ابن ماجه"
    ],
    "grades": [
      {
        "rank": "hasan-sahih",
        "scholar": "الترمذي",
        "quote": "قال الترمذي: حديث حسن صحيح.",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 221,
          "url": "https://shamela.ws/book/1956/219",
          "report": 621
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إذا سافر يقول"
  },
  {
    "id": "travel-stopping",
    "occasions": [
      "travel"
    ],
    "content": {
      "kind": "text",
      "text": "أعُوذُ بِكَلِماتِ اللَّهِ التَّامَّاتِ مِنْ شَرّ ما خلق"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 226,
      "url": "https://shamela.ws/book/1956/224",
      "report": 638
    },
    "collections": [
      "صحيح مسلم",
      "موطأ مالك",
      "كتاب الترمذي"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "مسلم",
        "quote": "صحيح مسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 226,
          "url": "https://shamela.ws/book/1956/224",
          "report": 638
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "مَنْ نَزَلَ مَنْزلًا ثُمَّ قالَ",
    "virtueQuote": "لم يضره شئ حَتى يَرْتَحِلَ مِنْ مَنْزِلِهِ ذلكَ"
  },
  {
    "id": "travel-return",
    "occasions": [
      "travel"
    ],
    "content": {
      "kind": "text",
      "text": "آيِبُونَ تائِبُونَ عابِدُون لِرَبِّنا حامِدُونَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 226,
      "url": "https://shamela.ws/book/1956/224",
      "report": 641
    },
    "collections": [
      "صحيح مسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "مسلم",
        "quote": "صحيح مسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 226,
          "url": "https://shamela.ws/book/1956/224",
          "report": 641
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "حتى إذا كنّا بظهر المدينة قال"
  }
];

export function adhkarFor(occasion: AdhkarOccasion): readonly Dhikr[] {
  return ADHKAR.filter(item => item.occasions.includes(occasion));
}

export const dhikrTarget = (item: Dhikr) => item.steps?.reduce((sum, step) => sum + step.count, 0) ?? item.repeat?.count ?? 1;

export function stepAt(item: Dhikr, said: number): { step: DhikrStep; index: number; said: number } | undefined {
  let before = 0;
  for (const [index, step] of (item.steps ?? []).entries()) {
    if (said < before + step.count || index === item.steps!.length - 1) return { step, index, said: Math.min(step.count, said - before) };
    before += step.count;
  }
  return undefined;
}

export function dhikrById(id: string): Dhikr | undefined {
  return ADHKAR.find(item => item.id === id);
}

export const REPORT_NUMBER = /^[٠-٩]+ - /;

export function reportText(report: number): string {
  const paragraphs = (witness.reports as Record<string, string[]>)[String(report)];
  if (!paragraphs) throw new Error(`al-Adhkar report ${report} is not in shared/adhkar/author-excerpts.json`);
  return paragraphs.join(' ');
}

function reportOf(item: Dhikr): number {
  const report = item.citation.report;
  if (report === undefined) throw new Error(`${item.id} names no al-Adhkar report`);
  return report;
}

export const shamelaPage = (url: string): number => {
  const page = /^https:\/\/shamela\.ws\/book\/\d+\/(\d+)$/.exec(url);
  if (!page) throw new Error(`${url} is not a Shamela page`);
  return Number(page[1]);
};

export function citedWords(citation: AdhkarCitation, text: string): Passage {
  if (citation.source === 'nataij-afkar') return passage('nataij', shamelaPage(citation.url), text);
  if (citation.report === undefined) throw new Error(`${citation.url} names no al-Adhkar report`);
  return passage(citation.source === 'adhkar-nawawi' ? 'adhkar' : 'mustu', citation.report, text);
}
export const dhikrGradeWords = (grade: DhikrGrade): Passage => citedWords(grade.citation, grade.quote);

const reportWords = (item: Dhikr): string =>
  [...(item.fixes ?? []), ...(item.reportFixes ?? [])].reduce((words, fix) => words.replace(fix.printed, fix.reads), reportText(reportOf(item)).replace(REPORT_NUMBER, ''));

export const dhikrReport = (item: Dhikr): Passage => passage('adhkar', reportOf(item), reportWords(item));

export const sahihWords = ({ book, n }: SahihCitation, text: string): Passage => passage(book, n, text, true);

export function dhikrSaying(item: Dhikr): readonly Passage[] {
  if (item.content.kind !== 'text') return [];
  const { sahih } = item;
  if (sahih) return dhikrSayingParts(item).map(part => sahihWords(sahih, part));
  const whole = reportWords(item);
  return (item.content.parts ?? [item.content.text]).map(part => passage('adhkar', reportOf(item), part, part !== whole));
}

export const SAYING_JOIN = ' ';

export function dhikrOpening(item: Dhikr, text: string): BookPiece[] {
  const parts = dhikrSayingParts(item);
  const words = dhikrSaying(item);
  const out: BookPiece[] = [];
  let left = text;
  for (const [i, part] of parts.entries()) {
    if (!left) break;
    if (i > 0) {
      if (!left.startsWith(SAYING_JOIN)) throw new Error(`${item.id}: the opening leaves its part`);
      out.push({ mark: SAYING_JOIN });
      left = left.slice(SAYING_JOIN.length);
    }
    const take = left.length > part.length ? part : left;
    out.push({ words: openingOf(words[i], take) });
    left = left.slice(take.length);
  }
  if (left) throw new Error(`${item.id}: the opening runs past the saying`);
  return out;
}

const NARRATOR_TURN = /(?:^|\s)[فو]?قال/u;

export function dhikrPromise(item: Dhikr): Passage | undefined {
  if (!item.virtueQuote) return undefined;
  const whole = reportWords(item);
  const pieces = [item.occasionQuote, ...dhikrSayingParts(item), item.virtueQuote, item.promiseThrough ?? ''].filter(Boolean).flatMap(piece => {
    const at = whole.indexOf(piece);
    return at < 0 ? [] : [{ from: at, to: at + piece.length }];
  });
  if (!pieces.length) return undefined;
  const first = Math.min(...pieces.map(piece => piece.from));
  const to = Math.max(...pieces.map(piece => piece.to));
  const quote = whole.lastIndexOf('"', first);
  const from = quote >= 0 && !NARRATOR_TURN.test(whole.slice(quote + 1, first)) ? quote + 1 : whole.lastIndexOf(':', first) + 1;
  const text = whole.slice(from, to).trim();
  return passage('adhkar', reportOf(item), text, text !== whole);
}

export const dhikrSayingParts = (item: Dhikr): readonly string[] => (item.content.kind === 'text' ? item.content.parts ?? [item.content.text] : []);

const quranLine = (ranges: readonly { surah: number; from: number; to: number }[]) =>
  ranges.map(range => `${surahName(range.surah)} ${num(range.from)}${range.to > range.from ? `–${num(range.to)}` : ''}`).join('، ');

export const dhikrPlaces = (item: Dhikr): string | undefined => (item.content.kind === 'quran' ? quranLine(item.content.ranges) : undefined);

export const dhikrLabel = (item: Dhikr): string => dhikrPlaces(item) ?? (item.content.kind === 'text' ? item.content.text : '');

export const dhikrMatches = (item: Dhikr, pattern: RegExp): boolean =>
  new RegExp(pattern.source).test([dhikrLabel(item), item.occasionQuote, item.virtueQuote ?? ''].join(' '));
