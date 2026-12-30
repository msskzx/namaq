export const ADHKAR_OCCASIONS = ['morning', 'evening', 'waking', 'sleep', 'after-prayer', 'clothing', 'leaving-home', 'food', 'travel', 'wudu', 'adhan', 'mosque', 'in-prayer', 'distress', 'illness', 'death', 'weather'] as const;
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
  moment?: string;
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
  noteQuote?: string;
  fixes?: readonly DhikrFix[];
  reportFixes?: readonly DhikrFix[];
  steps?: readonly DhikrStep[];
  sahih?: DhikrSahih;
  narrations?: readonly DhikrNarration[];
};

export type SahihCitation = { book: SahihSlug; n: number; shamela: number };

type Differing = {
  quote: string;
  lead?: string;
  differs: readonly string[];
};
export type DhikrJudgment = { quote: string; about?: string; scholar: string; citation: AdhkarCitation };
export type SahihNarration = Differing & SahihCitation;
export type JudgedNarration = Differing & { citation: AdhkarCitation; judgment: DhikrJudgment };
export type DhikrNarration = SahihNarration | JudgedNarration;

export type DhikrSahih = SahihCitation & {
  also: readonly SahihCitation[];
  judgment?: DhikrJudgment;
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
      "text": "الْحَمْدُ لِلهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ"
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
    "occasionQuote": "وَإِذَا اسْتَيْقَظَ قَالَ",
    "sahih": {
      "book": "bukhari",
      "n": 6314,
      "shamela": 9466,
      "also": [
        {
          "book": "bukhari",
          "n": 6312,
          "shamela": 9463
        },
        {
          "book": "bukhari",
          "n": 6324,
          "shamela": 9484
        },
        {
          "book": "bukhari",
          "n": 6325,
          "shamela": 9485
        },
        {
          "book": "bukhari",
          "n": 7394,
          "shamela": 10996
        },
        {
          "book": "bukhari",
          "n": 7395,
          "shamela": 10997
        },
        {
          "book": "muslim",
          "n": 2711,
          "shamela": 6821
        }
      ]
    }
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
    "occasionQuote": "إذَا اسْتَيْقَظَ أَحَدُكُمْ فَلْيَقُلْ",
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 1,
          "page": 112,
          "url": "https://shamela.ws/book/30108/121"
        },
        "quote": "الحمد لله الذي عافاني في جسدي، ورد علي روحي وأذن لي بذكره",
        "differs": [
          "عافاني في جسدي، ورد علي روحي"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن من هذا الوجه بهذا السياق",
          "citation": {
            "source": "nataij-afkar",
            "volume": 1,
            "page": 113,
            "url": "https://shamela.ws/book/30108/122"
          }
        }
      }
    ]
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
      "text": "اللَّهُمَّ! أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ. تَبَارَكْتَ ذَا الْجَلَالِ وَالإِكْرَامِ"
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
    "occasionQuote": "إِذَا انْصَرَفَ مِنْ صَلَاتِهِ",
    "sahih": {
      "book": "muslim",
      "n": 591,
      "shamela": 1275,
      "also": [
        {
          "book": "muslim",
          "n": 592,
          "shamela": 1276
        }
      ]
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 592,
        "shamela": 1276,
        "quote": "وَفِي رِوَايَةِ ابْنِ نُمَيْرٍ \"يَا ذَا الْجَلَالِ وَالإِكْرَامِ\"",
        "lead": "وَفِي رِوَايَةِ ابْنِ نُمَيْرٍ ",
        "differs": [
          "يَا ذَا الْجَلَالِ وَالإِكْرَامِ"
        ]
      }
    ]
  },
  {
    "id": "prayer-giving",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ"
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
    "occasionQuote": "فِي دُبُرِ كُلِّ صَلَاةٍ مَكْتُوبَةٍ",
    "sahih": {
      "book": "bukhari",
      "n": 844,
      "shamela": 1385,
      "also": [
        {
          "book": "bukhari",
          "n": 6330,
          "shamela": 9492
        },
        {
          "book": "bukhari",
          "n": 7292,
          "shamela": 10859
        },
        {
          "book": "muslim",
          "n": 593,
          "shamela": 1279
        },
        {
          "book": "bukhari",
          "n": 6615,
          "shamela": 9886
        },
        {
          "book": "bukhari",
          "n": 6473,
          "shamela": 9707
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6473,
        "shamela": 9707,
        "quote": "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهْوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ ثَلَاثَ مَرَّاتٍ",
        "differs": [
          "ثَلَاثَ مَرَّاتٍ"
        ]
      }
    ]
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
      "text": "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ. لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ. لَا إِلَهَ إِلَّا اللَّهُ. وَلَا نَعْبُدُ إِلَّا إِيَّاهُ. لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ. وَلَهُ الثَّنَاءُ الْحَسَنُ. لَا إِلَهَ إِلَّا اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ"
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
    "occasionQuote": "فِي دُبُرِ كُلِّ صَلَاةٍ، حِينَ يُسَلِّمُ",
    "noteQuote": "كَانَ رَسُولُ اللَّهِ ﷺ يُهَلِّلُ بِهِنَّ دُبُرَ كُلِّ صَلَاةٍ",
    "sahih": {
      "book": "muslim",
      "n": 594,
      "shamela": 1284,
      "also": []
    }
  },
  {
    "id": "prayer-hundred",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "مَنْ سَبَّحَ اللَّهَ فِي دُبُرِ كُلِّ صَلَاةٍ ثَلَاثًا وَثَلَاثِينَ. وَحَمِدَ اللَّهَ ثَلَاثًا وَثَلَاثِينَ. وَكَبَّرَ اللَّهَ ثَلَاثًا وَثَلَاثِينَ. فَتِلْكَ تِسْعَةٌ وَتِسْعُونَ. وَقَالَ، تَمَامَ الْمِائَةِ: لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ. لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 72,
      "url": "https://shamela.ws/book/1956/70",
      "report": 188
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
          "page": 72,
          "url": "https://shamela.ws/book/1956/70",
          "report": 188
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "فِي دُبُرِ كُلِّ صَلَاةٍ",
    "steps": [
      {
        "count": 33,
        "quote": "سَبَّحَ اللَّهَ فِي دُبُرِ كُلِّ صَلَاةٍ ثَلَاثًا وَثَلَاثِينَ"
      },
      {
        "count": 33,
        "quote": "وَحَمِدَ اللَّهَ ثَلَاثًا وَثَلَاثِينَ"
      },
      {
        "count": 33,
        "quote": "وَكَبَّرَ اللَّهَ ثَلَاثًا وَثَلَاثِينَ"
      },
      {
        "count": 1,
        "quote": "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ. لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ"
      }
    ],
    "virtueQuote": "غُفِرَتْ خَطَايَاهُ وَإِنْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ",
    "sahih": {
      "book": "muslim",
      "n": 597,
      "shamela": 1293,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 596,
        "shamela": 1290,
        "quote": "ثَلَاثٌ وَثَلَاثُونَ تَسْبِيحَةً. وَثَلَاثٌ وَثَلَاثُونَ تَحْمِيدَةً. وَأَرْبَعٌ وَثَلَاثُونَ تَكْبِيرَةً",
        "differs": [
          "وَأَرْبَعٌ وَثَلَاثُونَ تَكْبِيرَةً"
        ]
      }
    ]
  },
  {
    "id": "prayer-after-prayers",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "ثَلَاثٌ وَثَلَاثُونَ تَسْبِيحَةً. وَثَلَاثٌ وَثَلَاثُونَ تَحْمِيدَةً. وَأَرْبَعٌ وَثَلَاثُونَ تَكْبِيرَةً"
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
    "occasionQuote": "دُبُرَ كُلِّ صَلَاةٍ مَكْتُوبَةٍ",
    "steps": [
      {
        "count": 33,
        "quote": "ثَلَاثٌ وَثَلَاثُونَ تَسْبِيحَةً"
      },
      {
        "count": 33,
        "quote": "وَثَلَاثٌ وَثَلَاثُونَ تَحْمِيدَةً"
      },
      {
        "count": 34,
        "quote": "وَأَرْبَعٌ وَثَلَاثُونَ تَكْبِيرَةً"
      }
    ],
    "virtueQuote": "لَا يَخِيبُ قَائِلُهُنَّ (أَوْ فَاعِلُهُنَّ)",
    "sahih": {
      "book": "muslim",
      "n": 596,
      "shamela": 1290,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 597,
        "shamela": 1293,
        "quote": "مَنْ سَبَّحَ اللَّهَ فِي دُبُرِ كُلِّ صَلَاةٍ ثَلَاثًا وَثَلَاثِينَ. وَحَمِدَ اللَّهَ ثَلَاثًا وَثَلَاثِينَ. وَكَبَّرَ اللَّهَ ثَلَاثًا وَثَلَاثِينَ. فَتِلْكَ تِسْعَةٌ وَتِسْعُونَ. وَقَالَ، تَمَامَ الْمِائَةِ: لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ. لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ - غُفِرَتْ خَطَايَاهُ وَإِنْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ",
        "differs": [
          "وَقَالَ، تَمَامَ الْمِائَةِ: لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ. لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ"
        ]
      },
      {
        "book": "bukhari",
        "n": 843,
        "shamela": 1384,
        "quote": "تَقُولُ سُبْحَانَ اللهِ، وَالْحَمْدُ لِلهِ، وَاللهُ أَكْبَرُ، حَتَّى يَكُونَ مِنْهُنَّ كُلِّهِنَّ ثَلَاثًا وَثَلَاثِينَ",
        "differs": [
          "مِنْهُنَّ كُلِّهِنَّ ثَلَاثًا وَثَلَاثِينَ"
        ]
      },
      {
        "book": "bukhari",
        "n": 6329,
        "shamela": 9491,
        "quote": "تُسَبِّحُونَ فِي دُبُرِ كُلِّ صَلَاةٍ عَشْرًا، وَتَحْمَدُونَ عَشْرًا، وَتُكَبِّرُونَ عَشْرًا",
        "differs": [
          "عَشْرًا، وَتَحْمَدُونَ عَشْرًا، وَتُكَبِّرُونَ عَشْرًا"
        ]
      }
    ]
  },
  {
    "id": "prayer-cowardice",
    "occasions": [
      "after-prayer"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْجُبْنِ وَأَعُوذُ بِكَ أَنْ أُرَدَّ إِلَى أَرْذَلِ الْعُمُرِ وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الدُّنْيَا وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ"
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
    "occasionQuote": "كَانَ يَتَعَوَّذُ مِنْهُنَّ دُبُرَ الصَّلَاةِ",
    "sahih": {
      "book": "bukhari",
      "n": 2822,
      "shamela": 4472,
      "also": [
        {
          "book": "bukhari",
          "n": 6365,
          "shamela": 9547
        },
        {
          "book": "bukhari",
          "n": 6370,
          "shamela": 9556
        },
        {
          "book": "bukhari",
          "n": 6374,
          "shamela": 9563
        },
        {
          "book": "bukhari",
          "n": 6390,
          "shamela": 9589
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6370,
        "shamela": 9556,
        "quote": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْبُخْلِ، وَأَعُوذُ بِكَ مِنَ الْجُبْنِ، وَأَعُوذُ بِكَ أَنْ أُرَدَّ إِلَى أَرْذَلِ الْعُمُرِ، وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الدُّنْيَا، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ",
        "differs": [
          "مِنَ الْبُخْلِ"
        ]
      }
    ]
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
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 326,
          "url": "https://shamela.ws/book/30108/911"
        },
        "quote": "إذا صليت الغداة فقل قبل أن تكلم أحدًا: اللهم أجرني من النار سبع مراتٍ",
        "differs": [
          "قبل أن تكلم أحدًا"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 326,
            "url": "https://shamela.ws/book/30108/911"
          }
        }
      }
    ]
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
    "occasionQuote": "كان رسول الله ﷺ إذا صلى الصبح قال",
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 330,
          "url": "https://shamela.ws/book/30108/916"
        },
        "quote": "وفي رواية مسلم بن إبراهيم «صالحًا» بدل «متقبلًا»",
        "lead": "وفي رواية مسلم بن إبراهيم ",
        "differs": [
          "صالحًا"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 330,
            "url": "https://shamela.ws/book/30108/916"
          }
        }
      }
    ]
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
    "occasionQuote": "وإذا أمسى",
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 350,
          "url": "https://shamela.ws/book/30108/939"
        },
        "quote": "اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير",
        "differs": [
          "وبك أصبحنا",
          "وإليك المصير"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث صحيح غريب",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 350,
            "url": "https://shamela.ws/book/30108/939"
          }
        }
      }
    ]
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
    "occasionQuote": "قُلْها إذَا أصْبَحْتَ وَإذَا أمْسَيْتَ وَإذَا أخَذْتَ مَضْجَعَكَ",
    "narrations": [
      {
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 78,
          "url": "https://shamela.ws/book/1956/76",
          "report": 212
        },
        "quote": "وزاد فيه بعد قوله: \" وَشِرْكِهِ \"، وأنْ نَقْتَرِفَ سُوءًا عَلى أنْفُسِنا أوْ نَجُرَّهُ إلى مُسْلِمٍ",
        "lead": "وزاد فيه بعد قوله: \" وَشِرْكِهِ \"، ",
        "differs": [
          "وأنْ نَقْتَرِفَ سُوءًا عَلى أنْفُسِنا أوْ نَجُرَّهُ إلى مُسْلِمٍ"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن",
          "about": "رواية عبد الله بن عمرو لهذه الزيادة",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 365,
            "url": "https://shamela.ws/book/30108/956"
          }
        }
      }
    ]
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
    "occasionQuote": "حين يُمسي وحين يُصبح",
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 381,
          "url": "https://shamela.ws/book/30108/975"
        },
        "quote": "اللهم إني أسألك العفو والعافية في الدنيا والآخرة، اللهم إني أسألك العافية في ديني ودنياي وأهلي ومالي",
        "differs": [
          "العفو والعافية في الدنيا والآخرة"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن غريب لا نعرفه إلا من حديث عبادة بهذا السند",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 382,
            "url": "https://shamela.ws/book/30108/976"
          }
        }
      }
    ]
  },
  {
    "id": "morning-evening-master-forgiveness",
    "occasions": [
      "morning",
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ أَنْتَ رَبِّي، لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، اغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ"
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
    "occasionQuote": "وَمَنْ قَالَهَا مِنَ النَّهَارِ مُوقِنًا بِهَا فَمَاتَ مِنْ يَوْمِهِ قَبْلَ أَنْ يُمْسِيَ فَهُوَ مِنْ أَهْلِ الْجَنَّةِ، وَمَنْ قَالَهَا مِنَ اللَّيْلِ وَهْوَ مُوقِنٌ بِهَا فَمَاتَ قَبْلَ أَنْ يُصْبِحَ فَهْوَ مِنْ أَهْلِ الْجَنَّةِ",
    "virtueQuote": "فَهُوَ مِنْ أَهْلِ الْجَنَّةِ",
    "noteQuote": "سَيِّدُ الِاسْتِغْفَارِ",
    "sahih": {
      "book": "bukhari",
      "n": 6306,
      "shamela": 9452,
      "also": [
        {
          "book": "bukhari",
          "n": 6323,
          "shamela": 9483
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6323,
        "shamela": 9483,
        "quote": "اللَّهُمَّ أَنْتَ رَبِّي، لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ",
        "differs": [
          "وَأَبُوءُ لَكَ بِذَنْبِي",
          "أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ"
        ]
      }
    ]
  },
  {
    "id": "morning-evening-hundred-praise",
    "occasions": [
      "morning",
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ"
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
    "occasionQuote": "مَنْ قَالَ، حِينَ يُصْبِحُ وَحِينَ يُمْسِي",
    "repeat": {
      "count": 100,
      "quote": "مِائَةَ مَرَّةٍ",
      "scope": "whole-selection"
    },
    "virtueQuote": "لَمْ يَأْتِ أَحَدٌ، يَوْمَ الْقِيَامَةِ، بِأَفْضَلَ مِمَّا جَاءَ بِهِ. إِلَّا أَحَدٌ قَالَ مِثْلَ مَا قَالَ أَوْ زَادَ عَلَيْهِ",
    "sahih": {
      "book": "muslim",
      "n": 2692,
      "shamela": 6778,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6405,
        "shamela": 9613,
        "quote": "مَنْ قَالَ سُبْحَانَ اللهِ وَبِحَمْدِهِ فِي يَوْمٍ مِائَةَ مَرَّةٍ، حُطَّتْ خَطَايَاهُ وَإِنْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ",
        "differs": [
          "فِي يَوْمٍ",
          "حُطَّتْ خَطَايَاهُ وَإِنْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ"
        ]
      }
    ]
  },
  {
    "id": "evening-kingdom",
    "occasions": [
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ. وَالْحَمْدُ لِلَّهِ. لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ! أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا. وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا. رَبِّ! أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ. رَبِّ! أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
      "parts": [
        "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ. وَالْحَمْدُ لِلَّهِ. لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ",
        "لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ! أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا. وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا. رَبِّ! أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ. رَبِّ! أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ"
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
    "occasionQuote": "كَانَ نَبِيُّ اللَّهِ ﷺ إِذَا أَمْسَى قَالَ",
    "noteQuote": "أُرَاهُ قَالَ فِيهِنَّ",
    "sahih": {
      "book": "muslim",
      "n": 2723,
      "shamela": 6842,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 2723,
        "shamela": 6843,
        "quote": "اللَّهُمَّ! إِنِّي أَسْأَلُكَ مِنْ خَيْرِ هَذِهِ اللَّيْلَةِ وَخَيْرِ مَا فِيهَا. وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ مَا فِيهَا. اللَّهُمَّ! إِنِّي أَعُوذُ بِكَ مِنَ الْكَسَلِ وَالْهَرَمِ وَسُوءِ الْكِبَرِ. وَفِتْنَةِ الدُّنْيَا وَعَذَابِ الْقَبْرِ",
        "differs": [
          "مِنْ خَيْرِ هَذِهِ اللَّيْلَةِ وَخَيْرِ مَا فِيهَا",
          "وَالْهَرَمِ",
          "وَفِتْنَةِ الدُّنْيَا"
        ]
      }
    ]
  },
  {
    "id": "evening-perfect-words",
    "occasions": [
      "evening"
    ],
    "content": {
      "kind": "text",
      "text": "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ"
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
    "occasionQuote": "لَوْ قُلْتَ، حِينَ أَمْسَيْتَ",
    "virtueQuote": "لَمْ تَضُرَّكَ",
    "sahih": {
      "book": "muslim",
      "n": 2709,
      "shamela": 6814,
      "also": []
    },
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 358,
          "url": "https://shamela.ws/book/30108/948"
        },
        "quote": "من قال إذا أمسى ثلاث مراتٍ أعوذ بكلمات الله التامات كلها من شر ما خلق لم تضره حمةٌ تلك الليلة",
        "differs": [
          "ثلاث مراتٍ",
          "كلها"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث صحيح",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 358,
            "url": "https://shamela.ws/book/30108/948"
          }
        }
      }
    ]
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
    ],
    "narrations": [
      {
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 79,
          "url": "https://shamela.ws/book/1956/77",
          "report": 214
        },
        "quote": "ووقع في رواية أبي داود وغيره: \" وبمحمدٍ رسولًا \"",
        "lead": "ووقع في رواية أبي داود وغيره: ",
        "differs": [
          "رسولًا"
        ],
        "judgment": {
          "scholar": "النووي",
          "quote": "بأسانيد جيدة",
          "citation": {
            "source": "adhkar-nawawi",
            "volume": 1,
            "page": 79,
            "url": "https://shamela.ws/book/1956/77",
            "report": 214
          }
        }
      },
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 371,
          "url": "https://shamela.ws/book/30108/963"
        },
        "quote": "من قال حين يصبح وحين يمسي ثلاث مراتٍ رضيت بالله ربًا وبالإسلام دينًا وبمحمدٍ نبيًا كان حقًا على الله أن يرضيه",
        "differs": [
          "حين يصبح وحين يمسي ثلاث مراتٍ"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 371,
            "url": "https://shamela.ws/book/30108/963"
          }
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
    "virtueQuote": "أعْتَقَ اللَّهُ رُبُعَهُ مِنَ النَّارِ، فَمَنْ قَالَهَا مَرَّتَيْنِ أعْتَقَ اللَّهُ نصْفَهُ مِنَ النَّار، وَمَنْ قَالَها ثَلاثًا أَعْتَقَ الله ثَلاثَةَ أرْبَاعِهِ، فإنْ قالَهَا أَرْبَعًا أعْتَقَه اللَّهُ تَعالى مِنَ النَّارِ",
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 375,
          "url": "https://shamela.ws/book/30108/968"
        },
        "quote": "أنك أنت الله وحدك لا شريك لك، وأن محمدًا عبدك ورسولك",
        "differs": [
          "وحدك لا شريك لك"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن غريب",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 375,
            "url": "https://shamela.ws/book/30108/968"
          }
        }
      }
    ]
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
    "virtueQuote": "فَقَدْ أدَّى شُكْرَ يَوْمِهِ",
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 380,
          "url": "https://shamela.ws/book/30108/974"
        },
        "quote": "اللهم ما أصبح بي من نعمةٍ أو بأحدٍ من خلقك فمنك وحدك لا شريك لك، فلك الحمد ولك الشكر",
        "differs": [
          "أو بأحدٍ من خلقك"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 380,
            "url": "https://shamela.ws/book/30108/974"
          }
        }
      }
    ]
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
    "virtueQuote": "كانَ لَهُ عِدْلُ رَقَبَةٍ مِنْ وَلَدِ إسْمَاعِيلَ ﷺ، وكُتِبَ لَهُ عَشْرُ حَسَنَاتٍ، وَحُطَّ عَنْهُ عَشْرُ سَيِّئاتٍ، وَرُفِعَ لَهُ عَشْرُ دَرَجاتٍ، وكانَ فِي حِرْزٍ مِنَ الشَّيْطانِ حتى يُمْسِيَ"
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
    ],
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 401,
          "url": "https://shamela.ws/book/30108/998"
        },
        "quote": "أصبحنا على فطرة الإسلام وكلمة الإخلاص ودين نبينا محمدٍ وملة أبينا إبراهيم حنيفًا مسلمًا وما أنا من المشركين",
        "differs": [
          "أبينا"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 401,
            "url": "https://shamela.ws/book/30108/998"
          }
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
    "occasionQuote": "تَقُولِينَ إذَا أصْبَحْتِ وَإذَا أمْسَيْتِ",
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 407,
          "url": "https://shamela.ws/book/30108/1005"
        },
        "quote": "يا حي يا قيوم برحمتك نستغيث، فأصلح لي شأني كله، ولا تكلني إلى نفسي طرفة عينٍ",
        "differs": [
          "برحمتك نستغيث"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن غريب",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 407,
            "url": "https://shamela.ws/book/30108/1005"
          }
        }
      }
    ]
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
      "text": "اللَّهُمَّ بِاسْمِكَ أَحْيَا وَأَمُوتُ"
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
    "occasionQuote": "إِذَا أَوَى إِلَى فِرَاشِهِ",
    "sahih": {
      "book": "bukhari",
      "n": 7394,
      "shamela": 10996,
      "also": [
        {
          "book": "bukhari",
          "n": 6312,
          "shamela": 9463
        },
        {
          "book": "bukhari",
          "n": 6314,
          "shamela": 9466
        },
        {
          "book": "bukhari",
          "n": 6324,
          "shamela": 9484
        },
        {
          "book": "bukhari",
          "n": 6325,
          "shamela": 9485
        },
        {
          "book": "bukhari",
          "n": 7395,
          "shamela": 10997
        },
        {
          "book": "muslim",
          "n": 2711,
          "shamela": 6821
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6314,
        "shamela": 9466,
        "quote": "اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا",
        "differs": [
          "أَمُوتُ وَأَحْيَا"
        ]
      },
      {
        "book": "bukhari",
        "n": 7395,
        "shamela": 10997,
        "quote": "بِاسْمِكَ نَمُوتُ وَنَحْيَا",
        "differs": [
          "نَمُوتُ وَنَحْيَا"
        ]
      },
      {
        "book": "muslim",
        "n": 2711,
        "shamela": 6821,
        "quote": "اللَّهُمَّ! بِاسْمِكَ أَحْيَا وَبِاسْمِكَ أَمُوتُ",
        "differs": [
          "وَبِاسْمِكَ أَمُوتُ"
        ]
      }
    ]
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
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6318,
        "shamela": 9473,
        "quote": "فَكَبِّرَا ثَلَاثًا وَثَلَاثِينَ، وَسَبِّحَا ثَلَاثًا وَثَلَاثِينَ، وَاحْمَدَا ثَلَاثًا وَثَلَاثِينَ",
        "differs": [
          "فَكَبِّرَا ثَلَاثًا وَثَلَاثِينَ"
        ]
      },
      {
        "book": "bukhari",
        "n": 6318,
        "shamela": 9473,
        "quote": "وَعَنْ شُعْبَةَ، عَنْ خَالِدٍ، عَنِ ابْنِ سِيرِينَ قَالَ: التَّسْبِيحُ أَرْبَعٌ وَثَلَاثُونَ.",
        "lead": "وَعَنْ شُعْبَةَ، عَنْ خَالِدٍ، عَنِ ابْنِ سِيرِينَ قَالَ: ",
        "differs": [
          "التَّسْبِيحُ أَرْبَعٌ وَثَلَاثُونَ"
        ]
      },
      {
        "book": "bukhari",
        "n": 5362,
        "shamela": 8006,
        "quote": "ثُمَّ قَالَ سُفْيَانُ: إِحْدَاهُنَّ أَرْبَعٌ وَثَلَاثُونَ",
        "lead": "ثُمَّ قَالَ سُفْيَانُ: ",
        "differs": [
          "إِحْدَاهُنَّ أَرْبَعٌ وَثَلَاثُونَ"
        ]
      }
    ]
  },
  {
    "id": "sleep-side",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "بِاسْمِكَ رَبِّ وَضَعْتُ جَنْبِي وَبِكَ أَرْفَعُهُ، إِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ الصَّالِحِينَ"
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
    "occasionQuote": "إِذَا أَوَى أَحَدُكُمْ إِلَى فِرَاشِهِ",
    "instructionQuote": "فَلْيَنْفُضْ فِرَاشَهُ بِدَاخِلَةِ إِزَارِهِ",
    "sahih": {
      "book": "bukhari",
      "n": 6320,
      "shamela": 9477,
      "also": [
        {
          "book": "bukhari",
          "n": 7393,
          "shamela": 10995
        },
        {
          "book": "muslim",
          "n": 2714,
          "shamela": 6826
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 7393,
        "shamela": 10995,
        "quote": "فَلْيَنْفُضْهُ بِصَنِفَةِ ثَوْبِهِ ثَلَاثَ مَرَّاتٍ، وَلْيَقُلْ بِاسْمِكَ رَبِّ وَضَعْتُ جَنْبِي وَبِكَ أَرْفَعُهُ، إِنْ أَمْسَكْتَ نَفْسِي فَاغْفِرْ لَهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ",
        "differs": [
          "ثَلَاثَ مَرَّاتٍ",
          "فَاغْفِرْ لَهَا",
          "عِبَادَكَ"
        ]
      },
      {
        "book": "muslim",
        "n": 2714,
        "shamela": 6826,
        "quote": "سُبْحَانَكَ اللَّهُمَّ! رَبِّي بِكَ وَضَعْتُ جَنْبِي. وَبِكَ أَرْفَعُهُ. إِنْ أَمْسَكْتَ نَفْسِي، فَاغْفِرْ لَهَا. وَإِنْ أَرْسَلْتَهَا، فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ",
        "differs": [
          "سُبْحَانَكَ اللَّهُمَّ! رَبِّي بِكَ",
          "فَاغْفِرْ لَهَا",
          "عِبَادَكَ"
        ]
      }
    ]
  },
  {
    "id": "sleep-surrender",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَهْبَةً وَرَغْبَةً إِلَيْكَ، لَا مَلْجَأَ وَلَا مَنْجَا مِنْكَ إِلَّا إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ"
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
    "occasionQuote": "إِذَا أَتَيْتَ مَضْجَعَكَ",
    "instructionQuote": "فَاجْعَلْهُنَّ آخِرَ مَا تَقُولُ",
    "virtueQuote": "فَإِنْ مُتَّ مُتَّ عَلَى الْفِطْرَةِ",
    "sahih": {
      "book": "bukhari",
      "n": 6311,
      "shamela": 9461,
      "also": [
        {
          "book": "bukhari",
          "n": 247,
          "shamela": 430
        },
        {
          "book": "bukhari",
          "n": 6313,
          "shamela": 9464
        },
        {
          "book": "bukhari",
          "n": 6315,
          "shamela": 9468
        },
        {
          "book": "bukhari",
          "n": 7488,
          "shamela": 11110
        },
        {
          "book": "muslim",
          "n": 2710,
          "shamela": 6816
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6313,
        "shamela": 9464,
        "quote": "اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ",
        "differs": [
          "وَوَجَّهْتُ وَجْهِي إِلَيْكَ"
        ]
      },
      {
        "book": "bukhari",
        "n": 247,
        "shamela": 430,
        "quote": "اللَّهُمَّ أَسْلَمْتُ وَجْهِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ",
        "differs": [
          "أَسْلَمْتُ وَجْهِي إِلَيْكَ"
        ]
      }
    ]
  },
  {
    "id": "sleep-fed",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا، وَكَفَانَا وَآوَانَا. فَكَمْ مِمَّنْ لَا كَافِيَ لَهُ وَلَا مُؤْوِيَ"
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
    "occasionQuote": "إِذَا أَوَى إِلَى فِرَاشِهِ",
    "sahih": {
      "book": "muslim",
      "n": 2715,
      "shamela": 6828,
      "also": []
    }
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
    "occasionQuote": "ثُمَّ نَفَثَ فِيهِمَا، فَقَرَأَ فِيهِمَا",
    "repeat": {
      "count": 3,
      "quote": "يَفْعَلُ ذَلِكَ ثَلَاثَ مَرَّاتٍ",
      "scope": "whole-selection"
    },
    "instructionQuote": "ثُمَّ يَمْسَحُ بِهِمَا مَا اسْتَطَاعَ مِنْ جَسَدِهِ، يَبْدَأُ بِهِمَا عَلَى رَأْسِهِ وَوَجْهِهِ، وَمَا أَقْبَلَ مِنْ جَسَدِهِ",
    "sahih": {
      "book": "bukhari",
      "n": 5017,
      "shamela": 7474,
      "also": [
        {
          "book": "bukhari",
          "n": 6319,
          "shamela": 9475
        },
        {
          "book": "bukhari",
          "n": 5748,
          "shamela": 8600
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6319,
        "shamela": 9475,
        "quote": "نَفَثَ فِي يَدَيْهِ، وَقَرَأَ بِالْمُعَوِّذَاتِ، وَمَسَحَ بِهِمَا جَسَدَهُ",
        "differs": [
          "وَقَرَأَ بِالْمُعَوِّذَاتِ"
        ]
      },
      {
        "book": "bukhari",
        "n": 5748,
        "shamela": 8600,
        "quote": "نَفَثَ فِي كَفَّيْهِ بِقُلْ هُوَ اللهُ أَحَدٌ وَبِالْمُعَوِّذَتَيْنِ جَمِيعًا، ثُمَّ يَمْسَحُ بِهِمَا وَجْهَهُ، وَمَا بَلَغَتْ يَدَاهُ مِنْ جَسَدِهِ",
        "differs": [
          "وَجْهَهُ، وَمَا بَلَغَتْ يَدَاهُ مِنْ جَسَدِهِ"
        ]
      }
    ]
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
    "occasionQuote": "مَنْ قَرَأَ بِالْآيَتَيْنِ مِنْ آخِرِ سُورَةِ الْبَقَرَةِ فِي لَيْلَةٍ",
    "virtueQuote": "كَفَتَاهُ",
    "sahih": {
      "book": "bukhari",
      "n": 5009,
      "shamela": 7462,
      "also": [
        {
          "book": "bukhari",
          "n": 4008,
          "shamela": 6017
        },
        {
          "book": "muslim",
          "n": 807,
          "shamela": 1808
        },
        {
          "book": "muslim",
          "n": 808,
          "shamela": 1810
        },
        {
          "book": "bukhari",
          "n": 5040,
          "shamela": 7510
        },
        {
          "book": "bukhari",
          "n": 5051,
          "shamela": 7528
        }
      ]
    }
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
    "occasionQuote": "إِذَا أَوَيْتَ إِلَى فِرَاشِكَ فَاقْرَأْ آيَةَ الْكُرْسِيِّ",
    "virtueQuote": "لَنْ يَزَالَ عَلَيْكَ مِنَ اللهِ حَافِظٌ وَلَا يَقْرَبَكَ شَيْطَانٌ حَتَّى تُصْبِحَ",
    "sahih": {
      "book": "bukhari",
      "n": 2311,
      "shamela": 3669,
      "also": [
        {
          "book": "bukhari",
          "n": 3275,
          "shamela": 5125
        },
        {
          "book": "bukhari",
          "n": 5010,
          "shamela": 7463
        }
      ]
    }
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
    "instructionQuote": "وضعَ يدَه اليمنى تحتَ خدّه",
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 3,
          "page": 50,
          "url": "https://shamela.ws/book/30108/1097"
        },
        "quote": "اللهم قني عذابك يوم تجمع أو تبعث عبادك",
        "differs": [
          "تجمع أو تبعث"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن",
          "about": "حديث حذيفة",
          "citation": {
            "source": "nataij-afkar",
            "volume": 3,
            "page": 50,
            "url": "https://shamela.ws/book/30108/1097"
          }
        }
      }
    ]
  },
  {
    "id": "sleep-lord-of-heavens",
    "occasions": [
      "sleep"
    ],
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! رَبَّ السَّمَاوَاتِ وَرَبَّ الْأَرْضِ وَرَبَّ الْعَرْشِ الْعَظِيمِ. رَبَّنَا وَرَبَّ كُلِّ شَيْءٍ. فَالِقَ الْحَبِّ وَالنَّوَى. وَمُنْزِلَ التَّوْرَاةِ وَالْإِنْجِيلِ وَالْفُرْقَانِ. أَعُوذُ بِكَ مِنْ شَرِّ كُلِّ شَيْءٍ أَنْتَ آخِذٌ بِنَاصِيَتِهِ. اللَّهُمَّ! أَنْتَ الْأَوَّلُ فَلَيْسَ قَبْلَكَ شَيْءٌ. وَأَنْتَ الْآخِرُ فَلَيْسَ بَعْدَكَ شَيْءٌ. وَأَنْتَ الظَّاهِرُ فَلَيْسَ فَوْقَكَ شَيْءٌ. وَأَنْتَ الْبَاطِنُ فَلَيْسَ دُونَكَ شَيْءٌ. اقْضِ عَنَّا الدَّيْنَ وَأَغْنِنَا مِنَ الْفَقْرِ"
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
    "occasionQuote": "إِذَا أَرَادَ أَحَدُنَا أَنْ يَنَامَ",
    "sahih": {
      "book": "muslim",
      "n": 2713,
      "shamela": 6823,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 2713,
        "shamela": 6824,
        "quote": "مِنْ شَرِّ كُلِّ دَابَّةٍ أَنْتَ آخِذٌ بِنَاصِيَتِهَا",
        "differs": [
          "كُلِّ دَابَّةٍ"
        ]
      },
      {
        "book": "muslim",
        "n": 2713,
        "shamela": 6825,
        "quote": "قُولِي: اللَّهُمَّ! رَبَّ السَّمَاوَاتِ السَّبْعِ",
        "lead": "قُولِي: ",
        "differs": [
          "السَّبْعِ"
        ]
      }
    ]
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
    "occasionQuote": "كان يقول عند مضجعه",
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 2,
          "page": 384,
          "url": "https://shamela.ws/book/30108/979"
        },
        "quote": "اللهم إني أعوذ بوجهك الكريم وكلماتك التامات كلها من شر ما أنت آخذٌ بناصيته",
        "differs": [
          "التامات كلها"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن",
          "citation": {
            "source": "nataij-afkar",
            "volume": 2,
            "page": 385,
            "url": "https://shamela.ws/book/30108/980"
          }
        }
      }
    ]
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
      "text": "اللَّهُمَّ! خَلَقْتَ نَفْسِي وَأَنْتَ تَوَفَّاهَا. لَكَ مَمَاتُهَا وَمَحْيَاهَا. إِنْ أَحْيَيْتَهَا فَاحْفَظْهَا، وَإِنْ أَمَتَّهَا فَاغْفِرْ لَهَا. اللَّهُمَّ! إِنِّي أَسْأَلُكَ الْعَافِيَةَ"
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
    "occasionQuote": "أَمَرَ رَجُلًا، إِذَا أَخَذَ مَضْجَعَهُ",
    "noteQuote": "فَقَالَ: مِنْ خَيْرٍ مِنْ عُمَرَ، مِنْ رَسُولِ اللَّهِ ﷺ",
    "sahih": {
      "book": "muslim",
      "n": 2712,
      "shamela": 6822,
      "also": []
    }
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
    "occasionQuote": "إذا استجدّ ثوبًا",
    "narrations": [
      {
        "citation": {
          "source": "nataij-afkar",
          "volume": 1,
          "page": 125,
          "url": "https://shamela.ws/book/30108/137"
        },
        "quote": "كسوتني هذا الثوب فلك الحمد",
        "differs": [
          "كسوتني هذا الثوب فلك الحمد"
        ],
        "judgment": {
          "scholar": "ابن حجر العسقلاني",
          "quote": "هذا حديث حسن",
          "citation": {
            "source": "nataij-afkar",
            "volume": 1,
            "page": 125,
            "url": "https://shamela.ws/book/30108/137"
          }
        }
      }
    ]
  },
  {
    "id": "clothing-wear-it-out",
    "occasions": [
      "clothing"
    ],
    "content": {
      "kind": "text",
      "text": "أَبْلِي وَأَخْلِقِي"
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
    "occasionQuote": "فَأَلْبَسَهَا بِيَدِهِ",
    "repeat": {
      "count": 2,
      "quote": "مَرَّتَيْنِ",
      "scope": "whole-selection"
    },
    "sahih": {
      "book": "bukhari",
      "n": 5845,
      "shamela": 8746,
      "also": [
        {
          "book": "bukhari",
          "n": 5823,
          "shamela": 8714
        },
        {
          "book": "bukhari",
          "n": 5993,
          "shamela": 8977
        },
        {
          "book": "bukhari",
          "n": 3071,
          "shamela": 4867
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 5993,
        "shamela": 8977,
        "quote": "أَبْلِي وَأَخْلِقِي، ثُمَّ أَبْلِي وَأَخْلِقِي، ثُمَّ أَبْلِي وَأَخْلِقِي",
        "differs": [
          "ثُمَّ أَبْلِي وَأَخْلِقِي، ثُمَّ أَبْلِي وَأَخْلِقِي"
        ]
      },
      {
        "book": "bukhari",
        "n": 3071,
        "shamela": 4867,
        "quote": "أَبْلِي وَأَخْلِفِي",
        "differs": [
          "وَأَخْلِفِي"
        ]
      }
    ]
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
      "text": "الْحَمْدُ لِلهِ كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ، غَيْرَ مَكْفِيٍّ وَلَا مُوَدَّعٍ وَلَا مُسْتَغْنًى عَنْهُ رَبَّنَا"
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
    "occasionQuote": "كَانَ إِذَا رَفَعَ مَائِدَتَهُ قَالَ",
    "sahih": {
      "book": "bukhari",
      "n": 5458,
      "shamela": 8163,
      "also": [
        {
          "book": "bukhari",
          "n": 5459,
          "shamela": 8164
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 5459,
        "shamela": 8164,
        "quote": "الْحَمْدُ لِلهِ الَّذِي كَفَانَا وَأَرْوَانَا غَيْرَ مَكْفِيٍّ وَلَا مَكْفُورٍ",
        "differs": [
          "الَّذِي كَفَانَا وَأَرْوَانَا",
          "وَلَا مَكْفُورٍ"
        ]
      },
      {
        "book": "bukhari",
        "n": 5459,
        "shamela": 8164,
        "quote": "وَقَالَ مَرَّةً: الْحَمْدُ لِلهِ رَبِّنَا غَيْرَ مَكْفِيٍّ وَلَا مُوَدَّعٍ وَلَا مُسْتَغْنًى رَبَّنَا",
        "lead": "وَقَالَ مَرَّةً: ",
        "differs": [
          "الْحَمْدُ لِلهِ رَبِّنَا"
        ]
      }
    ]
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
      "text": "اللَّهُمَّ! بَارِكْ لَهُمْ فِي مَا رَزَقْتَهُمْ. وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ"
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
    "occasionQuote": "ادْعُ اللَّهَ لَنَا",
    "sahih": {
      "book": "muslim",
      "n": 2042,
      "shamela": 5262,
      "also": []
    }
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
    "occasionQuote": "إذا سافر يقول",
    "narrations": [
      {
        "book": "muslim",
        "n": 1343,
        "shamela": 3202,
        "quote": "يَتَعَوَّذُ مِنْ وَعْثَاءِ السَّفَرِ، وَكَآبَةِ الْمُنْقَلَبِ، وَالْحَوْرِ بَعْدَ الْكَوْنِ، وَدَعْوَةِ الْمَظْلُومِ، وَسُوءِ الْمَنْظَرِ فِي الْأَهْلِ وَالْمَالِ",
        "differs": [
          "وَالْحَوْرِ بَعْدَ الْكَوْنِ"
        ]
      }
    ]
  },
  {
    "id": "travel-stopping",
    "occasions": [
      "travel"
    ],
    "content": {
      "kind": "text",
      "text": "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ"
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
    "occasionQuote": "مَنْ نَزَلَ مَنْزِلًا ثُمَّ قَالَ",
    "virtueQuote": "لَمْ يَضُرَّهُ شَيْءٌ، حَتَّى يَرْتَحِلَ مِنْ مَنْزِلِهِ ذَلِكَ",
    "sahih": {
      "book": "muslim",
      "n": 2708,
      "shamela": 6812,
      "also": []
    }
  },
  {
    "id": "travel-return",
    "occasions": [
      "travel"
    ],
    "content": {
      "kind": "text",
      "text": "آيِبُونَ تَائِبُونَ عَابِدُونَ لِرَبِّنَا حَامِدُونَ"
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
    "occasionQuote": "حَتَّى إِذَا كُنَّا بِظَهْرِ الْمَدِينَةِ قَالَ",
    "sahih": {
      "book": "muslim",
      "n": 1345,
      "shamela": 3206,
      "also": [
        {
          "book": "bukhari",
          "n": 3085,
          "shamela": 4889
        },
        {
          "book": "bukhari",
          "n": 5968,
          "shamela": 8936
        },
        {
          "book": "bukhari",
          "n": 3086,
          "shamela": 4890
        },
        {
          "book": "bukhari",
          "n": 6185,
          "shamela": 9255
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 1797,
        "shamela": 2869,
        "quote": "كَانَ إِذَا قَفَلَ مِنْ غَزْوٍ أَوْ حَجٍّ أَوْ عُمْرَةٍ يُكَبِّرُ عَلَى كُلِّ شَرَفٍ مِنَ الْأَرْضِ ثَلَاثَ تَكْبِيرَاتٍ، ثُمَّ يَقُولُ: لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، آيِبُونَ تَائِبُونَ عَابِدُونَ سَاجِدُونَ لِرَبِّنَا حَامِدُونَ، صَدَقَ اللهُ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ",
        "lead": "كَانَ إِذَا قَفَلَ مِنْ غَزْوٍ أَوْ حَجٍّ أَوْ عُمْرَةٍ يُكَبِّرُ عَلَى كُلِّ شَرَفٍ مِنَ الْأَرْضِ ثَلَاثَ تَكْبِيرَاتٍ، ثُمَّ يَقُولُ: ",
        "differs": [
          "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
          "سَاجِدُونَ",
          "صَدَقَ اللهُ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ"
        ]
      }
    ]
  },
  {
    "id": "enter-toilet",
    "occasions": [
      "wudu"
    ],
    "moment": "عند دخول الخلاء",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 25,
      "url": "https://shamela.ws/book/1956/23",
      "report": 65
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
          "page": 25,
          "url": "https://shamela.ws/book/1956/23",
          "report": 65
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إِذَا دَخَلَ الْخَلَاءَ",
    "sahih": {
      "book": "bukhari",
      "n": 142,
      "shamela": 256,
      "also": [
        {
          "book": "bukhari",
          "n": 6322,
          "shamela": 9481
        },
        {
          "book": "muslim",
          "n": 375,
          "shamela": 775
        }
      ]
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 375,
        "shamela": 776,
        "quote": "أَعُوذُ بِاللَّهِ مِنَ الْخُبْثِ وَالْخَبَائِثِ",
        "differs": [
          "أَعُوذُ بِاللَّهِ"
        ]
      }
    ]
  },
  {
    "id": "after-wudu",
    "occasions": [
      "wudu"
    ],
    "moment": "بعد الوضوء",
    "content": {
      "kind": "text",
      "text": "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 28,
      "url": "https://shamela.ws/book/1956/26",
      "report": 74
    },
    "collections": [
      "رواه مسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "مسلم",
        "quote": "رواه مسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 28,
          "url": "https://shamela.ws/book/1956/26",
          "report": 74
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "مَنْ تَوَضَّأَ فَقَالَ",
    "sahih": {
      "book": "muslim",
      "n": 234,
      "shamela": 503,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 234,
        "shamela": 502,
        "quote": "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّدًا عَبْدُ اللَّهِ وَرَسُولُهُ، إِلَّا فُتِحَتْ لَهُ أَبْوَابُ الْجَنَّةِ الثَّمَانِيَةُ، يَدْخُلُ مِنْ أَيِّهَا شَاءَ",
        "differs": [
          "وَأَنَّ مُحَمَّدًا عَبْدُ اللَّهِ وَرَسُولُهُ"
        ]
      }
    ]
  },
  {
    "id": "adhan-answer",
    "occasions": [
      "adhan"
    ],
    "moment": "مع المؤذن",
    "content": {
      "kind": "text",
      "text": "إِذَا قَالَ الْمُؤَذِّنُ: اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ. فَقَالَ أَحَدُكُمُ: اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ. ثُمَّ قَالَ: أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ. قَالَ: أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ. ثُمَّ قَالَ: أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ. قَالَ: أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ. ثُمَّ قَالَ: حَيَّ عَلَى الصَّلَاةِ. قَالَ: لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ. ثُمَّ قَالَ: حَيَّ عَلَى الْفَلَاحِ. قَالَ: لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ. ثُمَّ قَالَ: اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ. قَالَ: اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ. ثُمَّ قَالَ: لَا إِلَهَ إِلَّا اللَّهُ. قَالَ: لَا إِلَهَ إِلَّا اللَّهُ، مِنْ قَلْبِهِ - دَخَلَ الْجَنَّةَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 37,
      "url": "https://shamela.ws/book/1956/35",
      "report": 99
    },
    "collections": [
      "رواه مسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "مسلم",
        "quote": "رواه مسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 37,
          "url": "https://shamela.ws/book/1956/35",
          "report": 99
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إِذَا قَالَ الْمُؤَذِّنُ",
    "instructionQuote": "إِذَا قَالَ الْمُؤَذِّنُ: اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ. فَقَالَ أَحَدُكُمُ: اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ. ثُمَّ قَالَ: أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ. قَالَ: أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ. ثُمَّ قَالَ: أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ. قَالَ: أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ. ثُمَّ قَالَ: حَيَّ عَلَى الصَّلَاةِ. قَالَ: لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ. ثُمَّ قَالَ: حَيَّ عَلَى الْفَلَاحِ. قَالَ: لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ. ثُمَّ قَالَ: اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ. قَالَ: اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ. ثُمَّ قَالَ: لَا إِلَهَ إِلَّا اللَّهُ. قَالَ: لَا إِلَهَ إِلَّا اللَّهُ، مِنْ قَلْبِهِ - دَخَلَ الْجَنَّةَ",
    "sahih": {
      "book": "muslim",
      "n": 385,
      "shamela": 796,
      "also": []
    }
  },
  {
    "id": "adhan-testimony",
    "occasions": [
      "adhan"
    ],
    "moment": "حين تسمع المؤذن",
    "content": {
      "kind": "text",
      "text": "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ. وَأَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ. رَضِيتُ بِاللَّهِ رَبًّا وَبِمُحَمَّدٍ رَسُولًا وَبِالإِسْلَامِ دِينًا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 37,
      "url": "https://shamela.ws/book/1956/35",
      "report": 100
    },
    "collections": [
      "رواه مسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "مسلم",
        "quote": "رواه مسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 37,
          "url": "https://shamela.ws/book/1956/35",
          "report": 100
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "مَنْ قَالَ حِينَ يَسْمَعُ الْمُؤَذِّنَ: أَشْهَدُ",
    "virtueQuote": "غُفِرَ لَهُ ذَنْبُهُ",
    "sahih": {
      "book": "muslim",
      "n": 386,
      "shamela": 797,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 386,
        "shamela": 797,
        "quote": "وَأَنَا أَشْهَدُ",
        "differs": [
          "وَأَنَا"
        ]
      }
    ]
  },
  {
    "id": "adhan-wasila",
    "occasions": [
      "adhan"
    ],
    "moment": "بعد الأذان",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 37,
      "url": "https://shamela.ws/book/1956/35",
      "report": 102
    },
    "collections": [
      "رواه البخاري"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري",
        "quote": "رواه البخاري",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 37,
          "url": "https://shamela.ws/book/1956/35",
          "report": 102
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "مَنْ قَالَ حِينَ يَسْمَعُ النِّدَاءَ",
    "virtueQuote": "حَلَّتْ لَهُ شَفَاعَتِي يَوْمَ الْقِيَامَةِ",
    "sahih": {
      "book": "bukhari",
      "n": 614,
      "shamela": 1016,
      "also": [
        {
          "book": "bukhari",
          "n": 4719,
          "shamela": 6950
        }
      ]
    }
  },
  {
    "id": "mosque-way",
    "occasions": [
      "mosque"
    ],
    "moment": "في الطريق إلى المسجد",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! اجْعَلْ فِي قَلْبِي نُورًا، وَفِي لِسَانِي نُورًا، وَاجْعَلْ فِي سَمْعِي نُورًا، وَاجْعَلْ فِي بَصَرِي نُورًا، وَاجْعَلْ مِنْ خَلْفِي نُورًا، وَمِنْ أَمَامِي نُورًا، وَاجْعَلْ مِنْ فَوْقِي نُورًا، وَمِنْ تَحْتِي نُورًا. اللَّهُمَّ! أَعْطِنِي نُورًا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 30,
      "url": "https://shamela.ws/book/1956/28",
      "report": 79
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
          "page": 30,
          "url": "https://shamela.ws/book/1956/28",
          "report": 79
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "فَخَرَجَ إِلَى الصَّلَاةِ. وَهُوَ يَقُولُ",
    "sahih": {
      "book": "muslim",
      "n": 763,
      "shamela": 1729,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6316,
        "shamela": 9470,
        "quote": "اللَّهُمَّ اجْعَلْ فِي قَلْبِي نُورًا، وَفِي بَصَرِي نُورًا، وَفِي سَمْعِي نُورًا، وَعَنْ يَمِينِي نُورًا، وَعَنْ يَسَارِي نُورًا، وَفَوْقِي نُورًا، وَتَحْتِي نُورًا، وَأَمَامِي نُورًا، وَخَلْفِي نُورًا، وَاجْعَلْ لِي نُورًا",
        "differs": [
          "وَعَنْ يَمِينِي نُورًا، وَعَنْ يَسَارِي نُورًا",
          "وَاجْعَلْ لِي نُورًا"
        ]
      },
      {
        "book": "muslim",
        "n": 763,
        "shamela": 1727,
        "quote": "اللَّهُمَّ! اجْعَلْ لِي فِي قَلْبِي نُورًا، وَفِي لِسَانِي نُورًا، وَفِي سَمْعِي نُورًا، وَفِي بَصَرِي نُورًا، وَمِنْ فَوْقِي نُورًا، وَمِنْ تَحْتِي نُورًا، وَعَنْ يَمِينِي نُورًا، وَعَنْ شِمَالِي نُورًا، وَمِنْ بَيْنِ يَدَيَّ نُورًا، وَمِنْ خَلْفِي نُورًا، وَاجْعَلْ فِي نَفْسِي نُورًا، وَأَعْظِمْ لِي نُورًا",
        "differs": [
          "وَعَنْ يَمِينِي نُورًا، وَعَنْ شِمَالِي نُورًا",
          "وَاجْعَلْ فِي نَفْسِي نُورًا، وَأَعْظِمْ لِي نُورًا"
        ]
      }
    ]
  },
  {
    "id": "mosque-enter",
    "occasions": [
      "mosque"
    ],
    "moment": "عند دخول المسجد",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 31,
      "url": "https://shamela.ws/book/1956/29",
      "report": 81
    },
    "collections": [
      "رواه مسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "مسلم",
        "quote": "رواه مسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 31,
          "url": "https://shamela.ws/book/1956/29",
          "report": 81
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إِذَا دَخَلَ أَحَدُكُمُ الْمَسْجِدَ، فَلْيَقُلْ",
    "sahih": {
      "book": "muslim",
      "n": 713,
      "shamela": 1585,
      "also": []
    }
  },
  {
    "id": "mosque-leave",
    "occasions": [
      "mosque"
    ],
    "moment": "عند الخروج من المسجد",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 31,
      "url": "https://shamela.ws/book/1956/29",
      "report": 81
    },
    "collections": [
      "رواه مسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "مسلم",
        "quote": "رواه مسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 31,
          "url": "https://shamela.ws/book/1956/29",
          "report": 81
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "وَإِذَا خَرَجَ، فَلْيَقُلْ",
    "sahih": {
      "book": "muslim",
      "n": 713,
      "shamela": 1585,
      "also": []
    }
  },
  {
    "id": "prayer-open-distance",
    "occasions": [
      "in-prayer"
    ],
    "moment": "بعد تكبيرة الإحرام",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ بَاعِدْ بَيْنِي وَبَيْنَ خَطَايَايَ كَمَا بَاعَدْتَ بَيْنَ الْمَشْرِقِ وَالْمَغْرِبِ، اللَّهُمَّ نَقِّنِي مِنَ الْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ، اللَّهُمَّ اغْسِلْ خَطَايَايَ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 43,
      "url": "https://shamela.ws/book/1956/41",
      "report": 115
    },
    "collections": [
      "ثابت في الصحيح"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "ثابت في الصحيح",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 43,
          "url": "https://shamela.ws/book/1956/41",
          "report": 115
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "يَسْكُتُ بَيْنَ التَّكْبِيرِ وَبَيْنَ الْقِرَاءَةِ",
    "sahih": {
      "book": "bukhari",
      "n": 744,
      "shamela": 1223,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 598,
        "shamela": 1295,
        "quote": "اللَّهُمَّ! بَاعِدْ بَيْنِي وَبَيْنَ خَطَايَايَ كَمَا بَاعَدْتَ بَيْنَ الْمَشْرِقِ وَالْمَغْرِبِ. اللَّهُمَّ! نَقِّنِي مِنْ خَطَايَايَ كَمَا يُنَقَّى الثَّوْبُ الأَبْيَضُ مِنَ الدَّنَسِ. اللَّهُمَّ! اغْسِلْنِي مِنْ خَطَايَايَ بِالثَّلْجِ وَالْمَاءِ وَالْبَرَدِ",
        "differs": [
          "مِنْ خَطَايَايَ",
          "بِالثَّلْجِ وَالْمَاءِ وَالْبَرَدِ"
        ]
      }
    ]
  },
  {
    "id": "prayer-open-face",
    "occasions": [
      "in-prayer"
    ],
    "moment": "بعد تكبيرة الإحرام",
    "content": {
      "kind": "text",
      "text": "وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالأَرْضَ حَنِيفًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ. إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ لَا شَرِيكَ لَهُ وَبِذَلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ. اللَّهُمَّ! أَنْتَ الْمَلِكُ لَا إِلَهَ إِلَّا أَنْتَ. أَنْتَ رَبِّي وَأَنَا عَبْدُكَ. ظَلَمْتُ نَفْسِي وَاعْتَرَفْتُ بِذَنْبِي فَاغْفِرْ لِي ذُنُوبِي جَمِيعًا. إِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ. وَاهْدِنِي لِأَحْسَنِ الأَخْلَاقِ. لَا يَهْدِي لِأَحْسَنِهَا إِلَّا أَنْتَ. وَاصْرِفْ عَنِّي سَيِّئَهَا. لَا يَصْرِفُ عَنِّي سَيِّئَهَا إِلَّا أَنْتَ. لَبَّيْكَ! وَسَعْدَيْكَ! وَالْخَيْرُ كُلُّهُ فِي يَدَيْكَ. وَالشَّرُّ لَيْسَ إِلَيْكَ. أَنَا بِكَ وَإِلَيْكَ. تَبَارَكْتَ وَتَعَالَيْتَ. أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 43,
      "url": "https://shamela.ws/book/1956/41",
      "report": 115
    },
    "collections": [
      "ثابت في الصحيح"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "مسلم",
        "quote": "ثابت في الصحيح",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 43,
          "url": "https://shamela.ws/book/1956/41",
          "report": 115
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "كَانَ إِذَا قَامَ إِلَى الصَّلَاةِ قَالَ",
    "sahih": {
      "book": "muslim",
      "n": 771,
      "shamela": 1741,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 771,
        "shamela": 1742,
        "quote": "وَأَنَا أَوَّلُ الْمُسْلِمِينَ",
        "differs": [
          "أَوَّلُ"
        ]
      }
    ]
  },
  {
    "id": "prayer-open-greatest",
    "occasions": [
      "in-prayer"
    ],
    "moment": "بعد تكبيرة الإحرام",
    "content": {
      "kind": "text",
      "text": "اللَّهُ أَكْبَرُ كَبِيرًا. وَالْحَمْدُ لِلَّهِ كَثِيرًا. وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلًا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 43,
      "url": "https://shamela.ws/book/1956/41",
      "report": 114
    },
    "collections": [],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "مسلم",
        "quote": "جميع ما ذكره من ثلاثة أحاديث أخرجها مسلم",
        "citation": {
          "source": "nataij-afkar",
          "volume": 1,
          "page": 388,
          "url": "https://shamela.ws/book/30108/419"
        },
        "reportedBy": "ابن حجر العسقلاني"
      }
    ],
    "occasionQuote": "بَيْنَمَا نَحْنُ نُصَلِّي مَعَ رَسُولِ اللَّهِ",
    "virtueQuote": "فُتِحَتْ لَهَا أَبْوَابُ السَّمَاءِ",
    "sahih": {
      "book": "muslim",
      "n": 601,
      "shamela": 1299,
      "also": []
    }
  },
  {
    "id": "tahajjud-open",
    "occasions": [
      "in-prayer"
    ],
    "moment": "في أول صلاة الليل",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ لَكَ الْحَمْدُ، أَنْتَ قَيِّمُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ، لَكَ مُلْكُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ، نُورُ السَّمَاوَاتِ وَالْأَرْضِ، وَلَكَ الْحَمْدُ أَنْتَ الْحَقُّ، وَوَعْدُكَ الْحَقُّ، وَلِقَاؤُكَ حَقٌّ، وَقَوْلُكَ حَقٌّ، وَالْجَنَّةُ حَقٌّ، وَالنَّارُ حَقٌّ، وَالنَّبِيُّونَ حَقٌّ، وَمُحَمَّدٌ ﷺ حَقٌّ، وَالسَّاعَةُ حَقٌّ، اللَّهُمَّ لَكَ أَسْلَمْتُ، وَبِكَ آمَنْتُ، وَعَلَيْكَ تَوَكَّلْتُ، وَإِلَيْكَ أَنَبْتُ، وَبِكَ خَاصَمْتُ، وَإِلَيْكَ حَاكَمْتُ، فَاغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ، وَمَا أَسْرَرْتُ وَمَا أَعْلَنْتُ، أَنْتَ الْمُقَدِّمُ وَأَنْتَ الْمُؤَخِّرُ لَا إِلَهَ إِلَّا أَنْتَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 25,
      "url": "https://shamela.ws/book/1956/23",
      "report": 64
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
          "page": 25,
          "url": "https://shamela.ws/book/1956/23",
          "report": 64
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إِذَا قَامَ مِنَ اللَّيْلِ يَتَهَجَّدُ قَالَ",
    "sahih": {
      "book": "bukhari",
      "n": 1120,
      "shamela": 1820,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6317,
        "shamela": 9471,
        "quote": "اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ نُورُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ قَيِّمُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ الْحَقُّ، وَوَعْدُكَ حَقٌّ، وَقَوْلُكَ حَقٌّ، وَلِقَاؤُكَ حَقٌّ، وَالْجَنَّةُ حَقٌّ، وَالنَّارُ حَقٌّ، وَالسَّاعَةُ حَقٌّ، وَالنَّبِيُّونَ حَقٌّ، وَمُحَمَّدٌ حَقٌّ، اللَّهُمَّ لَكَ أَسْلَمْتُ، وَعَلَيْكَ تَوَكَّلْتُ، وَبِكَ آمَنْتُ، وَإِلَيْكَ أَنَبْتُ، وَبِكَ خَاصَمْتُ، وَإِلَيْكَ حَاكَمْتُ، فَاغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ، وَمَا أَسْرَرْتُ وَمَا أَعْلَنْتُ، أَنْتَ الْمُقَدِّمُ وَأَنْتَ الْمُؤَخِّرُ، لَا إِلَهَ إِلَّا أَنْتَ، أَوْ لَا إِلَهَ غَيْرُكَ",
        "differs": [
          "وَمُحَمَّدٌ حَقٌّ",
          "أَوْ لَا إِلَهَ غَيْرُكَ"
        ]
      },
      {
        "book": "bukhari",
        "n": 7385,
        "shamela": 10983,
        "quote": "اللَّهُمَّ لَكَ الْحَمْدُ، أَنْتَ رَبُّ السَّمَاوَاتِ وَالْأَرْضِ، لَكَ الْحَمْدُ، أَنْتَ قَيِّمُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، لَكَ الْحَمْدُ، أَنْتَ نُورُ السَّمَاوَاتِ وَالْأَرْضِ، قَوْلُكَ الْحَقُّ، وَوَعْدُكَ الْحَقُّ، وَلِقَاؤُكَ حَقٌّ، وَالْجَنَّةُ حَقٌّ، وَالنَّارُ حَقٌّ، وَالسَّاعَةُ حَقٌّ، اللَّهُمَّ لَكَ أَسْلَمْتُ، وَبِكَ آمَنْتُ، وَعَلَيْكَ تَوَكَّلْتُ، وَإِلَيْكَ أَنَبْتُ، وَبِكَ خَاصَمْتُ، وَإِلَيْكَ حَاكَمْتُ، فَاغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ، وَأَسْرَرْتُ وَأَعْلَنْتُ، أَنْتَ إِلَهِي، لَا إِلَهَ لِي غَيْرُكَ",
        "differs": [
          "أَنْتَ رَبُّ السَّمَاوَاتِ وَالْأَرْضِ",
          "أَنْتَ إِلَهِي، لَا إِلَهَ لِي غَيْرُكَ"
        ]
      }
    ]
  },
  {
    "id": "ruku-great",
    "occasions": [
      "in-prayer"
    ],
    "moment": "في الركوع",
    "content": {
      "kind": "text",
      "text": "سُبْحَانَ رَبِّيَ الْعَظِيمِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 52,
      "url": "https://shamela.ws/book/1956/50",
      "report": 128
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
          "page": 52,
          "url": "https://shamela.ws/book/1956/50",
          "report": 128
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "ثُمَّ رَكَعَ فَجَعَلَ يَقُولُ",
    "sahih": {
      "book": "muslim",
      "n": 772,
      "shamela": 1743,
      "also": []
    }
  },
  {
    "id": "ruku-bowed",
    "occasions": [
      "in-prayer"
    ],
    "moment": "في الركوع",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! لَكَ رَكَعْتُ. وَبِكَ آمَنْتُ. وَلَكَ أَسْلَمْتُ. خَشَعَ لَكَ سَمْعِي وَبَصَرِي. وَمُخِّي وَعَظْمِي وَعَصَبِي"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 52,
      "url": "https://shamela.ws/book/1956/50",
      "report": 131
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
          "page": 52,
          "url": "https://shamela.ws/book/1956/50",
          "report": 131
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "وَإِذَا رَكَعَ قَالَ",
    "sahih": {
      "book": "muslim",
      "n": 771,
      "shamela": 1741,
      "also": []
    }
  },
  {
    "id": "ruku-forgive",
    "occasions": [
      "in-prayer"
    ],
    "moment": "في الركوع والسجود",
    "content": {
      "kind": "text",
      "text": "سُبْحَانَكَ اللَّهُمَّ رَبَّنَا وَبِحَمْدِكَ، اللَّهُمَّ اغْفِرْ لِي"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 52,
      "url": "https://shamela.ws/book/1956/50",
      "report": 130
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
          "page": 52,
          "url": "https://shamela.ws/book/1956/50",
          "report": 130
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "يَقُولُ فِي رُكُوعِهِ وَسُجُودِهِ",
    "sahih": {
      "book": "bukhari",
      "n": 794,
      "shamela": 1305,
      "also": [
        {
          "book": "bukhari",
          "n": 817,
          "shamela": 1344
        },
        {
          "book": "bukhari",
          "n": 4293,
          "shamela": 6316
        },
        {
          "book": "bukhari",
          "n": 4968,
          "shamela": 7403
        },
        {
          "book": "muslim",
          "n": 484,
          "shamela": 1032
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 4967,
        "shamela": 7402,
        "quote": "سُبْحَانَكَ رَبَّنَا وَبِحَمْدِكَ، اللَّهُمَّ اغْفِرْ لِي",
        "differs": [
          "سُبْحَانَكَ رَبَّنَا"
        ]
      },
      {
        "book": "muslim",
        "n": 484,
        "shamela": 1033,
        "quote": "سُبْحَانَكَ وَبِحَمْدِكَ. أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ",
        "differs": [
          "أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ"
        ]
      },
      {
        "book": "muslim",
        "n": 484,
        "shamela": 1035,
        "quote": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
        "differs": [
          "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ"
        ]
      }
    ]
  },
  {
    "id": "ruku-holy",
    "occasions": [
      "in-prayer"
    ],
    "moment": "في الركوع والسجود",
    "content": {
      "kind": "text",
      "text": "سُبُّوحٌ قُدُّوسٌ. رَبُّ الْمَلَائِكَةِ وَالرُّوحِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 52,
      "url": "https://shamela.ws/book/1956/50",
      "report": 132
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
          "page": 52,
          "url": "https://shamela.ws/book/1956/50",
          "report": 132
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "كَانَ يَقُولُ فِي رُكُوعِهِ وَسُجُودِهِ",
    "sahih": {
      "book": "muslim",
      "n": 487,
      "shamela": 1038,
      "also": []
    }
  },
  {
    "id": "rise-praise",
    "occasions": [
      "in-prayer"
    ],
    "moment": "عند الرفع من الركوع",
    "content": {
      "kind": "text",
      "text": "سَمِعَ اللهُ لِمَنْ حَمِدَهُ رَبَّنَا لَكَ الْحَمْدُ",
      "parts": [
        "سَمِعَ اللهُ لِمَنْ حَمِدَهُ",
        "رَبَّنَا لَكَ الْحَمْدُ"
      ]
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 54,
      "url": "https://shamela.ws/book/1956/52",
      "report": 137
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 54,
          "url": "https://shamela.ws/book/1956/52",
          "report": 137
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "حِينَ يَرْفَعُ صُلْبَهُ مِنَ الرَّكْعَةِ",
    "sahih": {
      "book": "bukhari",
      "n": 789,
      "shamela": 1296,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 795,
        "shamela": 1307,
        "quote": "اللَّهُمَّ رَبَّنَا وَلَكَ الْحَمْدُ",
        "differs": [
          "اللَّهُمَّ رَبَّنَا وَلَكَ الْحَمْدُ"
        ]
      },
      {
        "book": "bukhari",
        "n": 796,
        "shamela": 1309,
        "quote": "اللَّهُمَّ رَبَّنَا لَكَ الْحَمْدُ",
        "differs": [
          "اللَّهُمَّ"
        ]
      }
    ]
  },
  {
    "id": "rise-fill",
    "occasions": [
      "in-prayer"
    ],
    "moment": "بعد الرفع من الركوع",
    "content": {
      "kind": "text",
      "text": "رَبَّنَا لَكَ الْحَمْدُ. مِلْءُ السَّمَاوَاتِ وَالأَرْضِ. وَمِلْءُ مَا شِئْتَ مِنْ شَيْءٍ بَعْدُ. أَهْلَ الثَّنَاءِ وَالْمَجْدِ. أَحَقُّ مَا قَالَ الْعَبْدُ. وَكُلُّنَا لَكَ عَبْدٌ: اللَّهُمَّ! لَا مَانِعَ لِمَا أَعْطَيْتَ. وَلَا مُعْطِيَ لِمَا مَنَعْتَ. وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 54,
      "url": "https://shamela.ws/book/1956/52",
      "report": 139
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
          "page": 54,
          "url": "https://shamela.ws/book/1956/52",
          "report": 139
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إِذَا رَفَعَ رَأْسَهُ مِنَ الرُّكُوعِ قَالَ",
    "sahih": {
      "book": "muslim",
      "n": 477,
      "shamela": 1018,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 478,
        "shamela": 1019,
        "quote": "اللَّهُمَّ! رَبَّنَا لَكَ الْحَمْدُ. مِلْءُ السَّمَاوَاتِ وَمِلْءُ الأَرْضِ، وَمَا بَيْنَهُمَا. وَمِلْءُ مَا شِئْتَ مِنْ شَيْءٍ بَعْدُ. أَهْلَ الثَّنَاءِ وَالْمَجْدِ. لَا مَانِعَ لِمَا أَعْطَيْتَ. وَلَا مُعْطِيَ لِمَا مَنَعْتَ. وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ",
        "differs": [
          "اللَّهُمَّ",
          "وَمِلْءُ الأَرْضِ، وَمَا بَيْنَهُمَا"
        ]
      },
      {
        "book": "muslim",
        "n": 476,
        "shamela": 1014,
        "quote": "اللَّهُمَّ! رَبَّنَا لَكَ الْحَمْدُ. مِلْءُ السَّمَاوَاتِ وَمِلْءُ الأَرْضِ. وَمِلْءُ مَا شِئْتَ مِنْ شَيْءٍ بَعْدُ",
        "differs": [
          "اللَّهُمَّ",
          "وَمِلْءُ الأَرْضِ"
        ]
      },
      {
        "book": "muslim",
        "n": 476,
        "shamela": 1016,
        "quote": "اللَّهُمَّ! لَكَ الْحَمْدُ. مِلْءُ السَّمَاءِ وَمِلْءُ الأَرْضِ. وَمِلْءُ مَا شِئْتَ مِنْ شَيْءٍ بَعْدُ. اللَّهُمَّ! طَهِّرْنِي بِالثَّلْجِ وَالْبَرَدِ وَالْمَاءِ الْبَارِدِ. اللَّهُمَّ! طَهِّرْنِي مِنَ الذُّنُوبِ وَالْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الأَبْيَضُ مِنَ الْوَسَخِ",
        "differs": [
          "اللَّهُمَّ",
          "السَّمَاءِ وَمِلْءُ الأَرْضِ",
          "طَهِّرْنِي بِالثَّلْجِ وَالْبَرَدِ وَالْمَاءِ الْبَارِدِ. اللَّهُمَّ! طَهِّرْنِي مِنَ الذُّنُوبِ وَالْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الأَبْيَضُ مِنَ الْوَسَخِ"
        ]
      }
    ]
  },
  {
    "id": "rise-many",
    "occasions": [
      "in-prayer"
    ],
    "moment": "بعد الرفع من الركوع",
    "content": {
      "kind": "text",
      "text": "رَبَّنَا وَلَكَ الْحَمْدُ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 54,
      "url": "https://shamela.ws/book/1956/52",
      "report": 141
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
          "page": 54,
          "url": "https://shamela.ws/book/1956/52",
          "report": 141
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "فَلَمَّا رَفَعَ رَأْسَهُ مِنَ الرَّكْعَةِ",
    "virtueQuote": "رَأَيْتُ بِضْعَةً وَثَلَاثِينَ مَلَكًا يَبْتَدِرُونَهَا، أَيُّهُمْ يَكْتُبُهَا أَوَّلُ",
    "sahih": {
      "book": "bukhari",
      "n": 799,
      "shamela": 1313,
      "also": []
    }
  },
  {
    "id": "sujud-high",
    "occasions": [
      "in-prayer"
    ],
    "moment": "في السجود",
    "content": {
      "kind": "text",
      "text": "سُبْحَانَ رَبِّيَ الأَعْلَى"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 55,
      "url": "https://shamela.ws/book/1956/53",
      "report": 142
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
          "page": 55,
          "url": "https://shamela.ws/book/1956/53",
          "report": 142
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "ثُمَّ سَجَدَ فَقَالَ",
    "sahih": {
      "book": "muslim",
      "n": 772,
      "shamela": 1743,
      "also": []
    }
  },
  {
    "id": "sujud-prostrated",
    "occasions": [
      "in-prayer"
    ],
    "moment": "في السجود",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! لَكَ سَجَدْتُ. وَبِكَ آمَنْتُ. وَلَكَ أَسْلَمْتُ. سَجَدَ وَجْهِي لِلَّذِي خَلَقَهُ وَصَوَّرَهُ، وَشَقَّ سَمْعَهُ وَبَصَرَهُ. تَبَارَكَ اللَّهُ أَحْسَنُ الْخَالِقِينَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 55,
      "url": "https://shamela.ws/book/1956/53",
      "report": 145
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
          "page": 55,
          "url": "https://shamela.ws/book/1956/53",
          "report": 145
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "وَإِذَا سَجَدَ قَالَ",
    "sahih": {
      "book": "muslim",
      "n": 771,
      "shamela": 1741,
      "also": []
    }
  },
  {
    "id": "sujud-refuge",
    "occasions": [
      "in-prayer"
    ],
    "moment": "في السجود",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! أَعُوذُ بِرِضَاكَ مِنْ سَخَطِكَ. وَبِمُعَافَاتِكَ مِنْ عُقُوبَتِكَ. وَأَعُوذُ بِكَ مِنْكَ. لَا أُحْصِي ثَنَاءً عَلَيْكَ. أَنْتَ كَمَا أَثْنَيْتَ عَلَى نَفْسِكَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 56,
      "url": "https://shamela.ws/book/1956/54",
      "report": 148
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
          "page": 56,
          "url": "https://shamela.ws/book/1956/54",
          "report": 148
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "وَهُوَ فِي الْمَسْجَدِ. وَهُمَا مَنْصُوبَتَانِ. وَهُوَ يَقُولُ",
    "sahih": {
      "book": "muslim",
      "n": 486,
      "shamela": 1037,
      "also": []
    }
  },
  {
    "id": "sujud-forgive",
    "occasions": [
      "in-prayer"
    ],
    "moment": "في السجود",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! اغْفِرْ لِي ذَنْبِي كُلَّهُ. دِقَّهُ وَجِلَّهُ. وَأَوَّلَهُ وَآخِرَهُ. وَعَلَانِيَتَهُ وَسِرَّهُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 56,
      "url": "https://shamela.ws/book/1956/54",
      "report": 151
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
          "page": 56,
          "url": "https://shamela.ws/book/1956/54",
          "report": 151
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "كَانَ يَقُولُ فِي سُجُودِهِ",
    "sahih": {
      "book": "muslim",
      "n": 483,
      "shamela": 1031,
      "also": []
    }
  },
  {
    "id": "tashahhud",
    "occasions": [
      "in-prayer"
    ],
    "moment": "في التشهد",
    "content": {
      "kind": "text",
      "text": "التَّحِيَّاتُ لِلهِ، وَالصَّلَوَاتُ، وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 63,
      "url": "https://shamela.ws/book/1956/61",
      "report": 164
    },
    "collections": [
      "صحيحيهما"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحيهما",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 63,
          "url": "https://shamela.ws/book/1956/61",
          "report": 164
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "وَلَكِنْ قُولُوا",
    "sahih": {
      "book": "bukhari",
      "n": 7381,
      "shamela": 10976,
      "also": [
        {
          "book": "bukhari",
          "n": 831,
          "shamela": 1366
        },
        {
          "book": "bukhari",
          "n": 835,
          "shamela": 1372
        },
        {
          "book": "bukhari",
          "n": 1202,
          "shamela": 1940
        },
        {
          "book": "bukhari",
          "n": 6230,
          "shamela": 9327
        },
        {
          "book": "bukhari",
          "n": 6265,
          "shamela": 9385
        },
        {
          "book": "muslim",
          "n": 402,
          "shamela": 842
        }
      ]
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 403,
        "shamela": 847,
        "quote": "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ. السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ. السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ. أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ",
        "differs": [
          "الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ",
          "رَسُولُ اللَّهِ"
        ]
      },
      {
        "book": "muslim",
        "n": 404,
        "shamela": 849,
        "quote": "التَّحِيَّاتُ الطَّيِّبَاتُ الصَّلَوَاتُ لِلَّهِ. السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ. السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ. أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
        "differs": [
          "الطَّيِّبَاتُ الصَّلَوَاتُ لِلَّهِ"
        ]
      }
    ],
    "reportFixes": [
      {
        "printed": "عباد چلله",
        "reads": "عِبادِ الله",
        "quote": "وعلى عِبادِ الله الصَّالِحين",
        "citation": {
          "source": "adhkar-nawawi-mustu",
          "volume": 1,
          "page": 129,
          "url": "https://shamela.ws/book/13566/111",
          "report": 164
        }
      }
    ]
  },
  {
    "id": "prayer-salat",
    "occasions": [
      "in-prayer"
    ],
    "moment": "بعد التشهد",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 67,
      "url": "https://shamela.ws/book/1956/65",
      "report": 171
    },
    "collections": [
      "صحيح البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيح البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 67,
          "url": "https://shamela.ws/book/1956/65",
          "report": 171
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "كَيْفَ الصَّلَاةُ عَلَيْكُمْ أَهْلَ الْبَيْتِ",
    "sahih": {
      "book": "bukhari",
      "n": 3370,
      "shamela": 5232,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6357,
        "shamela": 9534,
        "quote": "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
        "differs": [
          "آلِ إِبْرَاهِيمَ"
        ]
      },
      {
        "book": "bukhari",
        "n": 3369,
        "shamela": 5231,
        "quote": "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَأَزْوَاجِهِ وَذُرِّيَّتِهِ كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ وَبَارِكْ عَلَى مُحَمَّدٍ وَأَزْوَاجِهِ وَذُرِّيَّتِهِ كَمَا بَارَكْتَ عَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
        "differs": [
          "وَأَزْوَاجِهِ وَذُرِّيَّتِهِ",
          "آلِ إِبْرَاهِيمَ"
        ]
      },
      {
        "book": "bukhari",
        "n": 4798,
        "shamela": 7086,
        "quote": "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ عَبْدِكَ وَرَسُولِكَ، كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ",
        "differs": [
          "عَبْدِكَ وَرَسُولِكَ",
          "آلِ إِبْرَاهِيمَ"
        ]
      },
      {
        "book": "muslim",
        "n": 405,
        "shamela": 852,
        "quote": "اللَّهُمَّ! صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ. كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ. وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ. كَمَا بَارَكْتَ عَلَى آلِ إِبْرَاهِيمَ. فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
        "differs": [
          "آلِ إِبْرَاهِيمَ",
          "فِي الْعَالَمِينَ"
        ]
      }
    ]
  },
  {
    "id": "salam-four",
    "occasions": [
      "in-prayer"
    ],
    "moment": "قبل السلام",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ. وَمِنْ عَذَابِ الْقَبْرِ. وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ. وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 67,
      "url": "https://shamela.ws/book/1956/65",
      "report": 173
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 67,
          "url": "https://shamela.ws/book/1956/65",
          "report": 173
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إِذَا تَشَهَّدَ أَحَدُكُمْ فَلْيَسْتَعِذْ بِاللَّهِ مِنْ أَرْبَعٍ",
    "sahih": {
      "book": "muslim",
      "n": 588,
      "shamela": 1267,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 1377,
        "shamela": 2214,
        "quote": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، وَمِنْ عَذَابِ النَّارِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ",
        "differs": [
          "وَمِنْ عَذَابِ النَّارِ"
        ]
      }
    ]
  },
  {
    "id": "salam-debt",
    "occasions": [
      "in-prayer"
    ],
    "moment": "قبل السلام",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ، وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الْمَحْيَا وَفِتْنَةِ الْمَمَاتِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْمَأْثَمِ وَالْمَغْرَمِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 68,
      "url": "https://shamela.ws/book/1956/66",
      "report": 174
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 68,
          "url": "https://shamela.ws/book/1956/66",
          "report": 174
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "كَانَ يَدْعُو فِي الصَّلَاةِ",
    "sahih": {
      "book": "bukhari",
      "n": 832,
      "shamela": 1368,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 589,
        "shamela": 1268,
        "quote": "اللَّهُمَّ! إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ. وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ. وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ. اللَّهُمَّ! إِنِّي أَعُوذُ بِكَ مِنَ الْمَأْثَمِ وَالْمَغْرَمِ",
        "differs": [
          "وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ"
        ]
      }
    ]
  },
  {
    "id": "salam-forgive",
    "occasions": [
      "in-prayer"
    ],
    "moment": "قبل السلام",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! اغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ. وَمَا أَسْرَرْتُ وَمَا أَعْلَنْتُ. وَمَا أَسْرَفْتُ. وَمَا أَنْتَ أَعْلَمُ بِهِ مِنِّي. أَنْتَ الْمُقَدِّمُ وَأَنْتَ الْمُؤَخِّرُ. لَا إِلَهَ إِلَّا أَنْتَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 68,
      "url": "https://shamela.ws/book/1956/66",
      "report": 175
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
          "page": 68,
          "url": "https://shamela.ws/book/1956/66",
          "report": 175
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "ثُمَّ يَكُونُ مِنْ آخِرِ مَا يَقُولُ بَيْنَ التَّشَهُّدِ وَالتَّسْلِيمِ",
    "sahih": {
      "book": "muslim",
      "n": 771,
      "shamela": 1741,
      "also": []
    }
  },
  {
    "id": "salam-wronged",
    "occasions": [
      "in-prayer"
    ],
    "moment": "قبل السلام",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ، وَارْحَمْنِي إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 68,
      "url": "https://shamela.ws/book/1956/66",
      "report": 176
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 68,
          "url": "https://shamela.ws/book/1956/66",
          "report": 176
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "عَلِّمْنِي دُعَاءً أَدْعُو بِهِ فِي صَلَاتِي",
    "sahih": {
      "book": "bukhari",
      "n": 834,
      "shamela": 1370,
      "also": [
        {
          "book": "bukhari",
          "n": 6326,
          "shamela": 9487
        }
      ]
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 2705,
        "shamela": 6803,
        "quote": "اللَّهُمَّ! إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَبِيرًا - وَقَالَ قُتَيْبَةُ: كَثِيرًا",
        "differs": [
          "كَبِيرًا"
        ]
      }
    ]
  },
  {
    "id": "istikhara",
    "occasions": [
      "distress"
    ],
    "moment": "بعد ركعتين من غير الفريضة، وسمِّ حاجتك",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، أَوْ قَالَ: عَاجِلِ أَمْرِي وَآجِلِهِ، فَاقْدُرْهُ لِي، وَيَسِّرْهُ لِي، ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي، فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، أَوْ قَالَ: فِي عَاجِلِ أَمْرِي وَآجِلِهِ، فَاصْرِفْهُ عَنِّي، وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِي الْخَيْرَ حَيْثُ كَانَ، ثُمَّ أَرْضِنِي"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 119,
      "url": "https://shamela.ws/book/1956/117",
      "report": 341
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
          "page": 119,
          "url": "https://shamela.ws/book/1956/117",
          "report": 341
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إِذَا هَمَّ أَحَدُكُمْ بِالْأَمْرِ، فَلْيَرْكَعْ رَكْعَتَيْنِ مِنْ غَيْرِ الْفَرِيضَةِ",
    "noteQuote": "وَيُسَمِّي حَاجَتَهُ",
    "sahih": {
      "book": "bukhari",
      "n": 1162,
      "shamela": 1883,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6382,
        "shamela": 9573,
        "quote": "اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، أَوْ قَالَ فِي عَاجِلِ أَمْرِي وَآجِلِهِ، فَاقْدُرْهُ لِي، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، أَوْ قَالَ فِي عَاجِلِ أَمْرِي وَآجِلِهِ، فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِي الْخَيْرَ حَيْثُ كَانَ ثُمَّ رَضِّنِي بِهِ",
        "differs": [
          "ثُمَّ رَضِّنِي بِهِ"
        ]
      },
      {
        "book": "bukhari",
        "n": 7390,
        "shamela": 10989,
        "quote": "اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ، اللَّهُمَّ فَإِنْ كُنْتَ تَعْلَمُ هَذَا الْأَمْرَ ثُمَّ يُسَمِّيهِ بِعَيْنِهِ خَيْرًا لِي فِي عَاجِلِ أَمْرِي وَآجِلِهِ قَالَ: أَوْ فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي، ثُمَّ بَارِكْ لِي فِيهِ، اللَّهُمَّ وَإِنْ كُنْتَ تَعْلَمُ أَنَّهُ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي أَوْ قَالَ: فِي عَاجِلِ أَمْرِي وَآجِلِهِ فَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِي الْخَيْرَ حَيْثُ كَانَ ثُمَّ رَضِّنِي بِهِ",
        "differs": [
          "ثُمَّ يُسَمِّيهِ بِعَيْنِهِ",
          "ثُمَّ رَضِّنِي بِهِ"
        ]
      }
    ]
  },
  {
    "id": "distress-throne",
    "occasions": [
      "distress"
    ],
    "moment": "عند الكرب",
    "content": {
      "kind": "text",
      "text": "لَا إِلَهَ إِلَّا اللهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 121,
      "url": "https://shamela.ws/book/1956/119",
      "report": 344
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 121,
          "url": "https://shamela.ws/book/1956/119",
          "report": 344
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "كَانَ يَقُولُ عِنْدَ الْكَرْبِ",
    "sahih": {
      "book": "bukhari",
      "n": 6346,
      "shamela": 9517,
      "also": [
        {
          "book": "muslim",
          "n": 2730,
          "shamela": 6854
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6345,
        "shamela": 9516,
        "quote": "لَا إِلَهَ إِلَّا اللهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللهُ رَبُّ السَّمَاوَاتِ وَالْأَرْضِ رَبُّ الْعَرْشِ الْعَظِيمِ",
        "differs": [
          "لَا إِلَهَ إِلَّا اللهُ رَبُّ السَّمَاوَاتِ وَالْأَرْضِ رَبُّ الْعَرْشِ الْعَظِيمِ"
        ]
      },
      {
        "book": "bukhari",
        "n": 7426,
        "shamela": 11038,
        "quote": "لَا إِلَهَ إِلَّا اللهُ الْعَلِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ رَبُّ الْعَرْشِ الكَرِيمِ",
        "differs": [
          "الْعَلِيمُ"
        ]
      }
    ]
  },
  {
    "id": "worry-debt",
    "occasions": [
      "distress"
    ],
    "moment": "من الهم والدين",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْجُبْنِ وَالْبُخْلِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 388,
      "url": "https://shamela.ws/book/1956/386",
      "report": 1170
    },
    "collections": [
      "صحيحيهما"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحيهما",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 388,
          "url": "https://shamela.ws/book/1956/386",
          "report": 1170
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "كَانَ النَّبِيُّ",
    "sahih": {
      "book": "bukhari",
      "n": 6369,
      "shamela": 9554,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 6363,
        "shamela": 9544,
        "quote": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ",
        "differs": [
          "وَالْبُخْلِ وَالْجُبْنِ"
        ]
      }
    ]
  },
  {
    "id": "good-both",
    "occasions": [
      "distress"
    ],
    "moment": "أكثر دعاء النبي ﷺ",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً، وَفِي الْآخِرَةِ حَسَنَةً، وَقِنَا عَذَابَ النَّارِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 121,
      "url": "https://shamela.ws/book/1956/119",
      "report": 347
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 121,
          "url": "https://shamela.ws/book/1956/119",
          "report": 347
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "كَانَ أَكْثَرُ دُعَاءِ النَّبِيِّ",
    "sahih": {
      "book": "bukhari",
      "n": 6389,
      "shamela": 9587,
      "also": [
        {
          "book": "bukhari",
          "n": 4522,
          "shamela": 6600
        }
      ]
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 2690,
        "shamela": 6775,
        "quote": "اللَّهُمَّ! آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
        "differs": [
          "اللَّهُمَّ! آتِنَا"
        ]
      }
    ]
  },
  {
    "id": "decree",
    "occasions": [
      "distress"
    ],
    "moment": "إذا أصابك ما تكره",
    "content": {
      "kind": "text",
      "text": "قَدَرُ اللَّهِ. وَمَا شَاءَ فَعَلَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 125,
      "url": "https://shamela.ws/book/1956/123",
      "report": 362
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
          "page": 125,
          "url": "https://shamela.ws/book/1956/123",
          "report": 362
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "وَإِنْ أَصَابَكَ شَيْءٌ فَلَا تَقُلْ: لَوْ أَنِّي فَعَلْتُ كَانَ كَذَا وَكَذَا. وَلَكِنْ قُلْ",
    "sahih": {
      "book": "muslim",
      "n": 2664,
      "shamela": 6709,
      "also": []
    }
  },
  {
    "id": "whisper-belief",
    "occasions": [
      "distress"
    ],
    "moment": "إذا وسوس لك الشيطان",
    "content": {
      "kind": "text",
      "text": "آمَنْتُ بِاللَّهِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 127,
      "url": "https://shamela.ws/book/1956/125",
      "report": 371
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 127,
          "url": "https://shamela.ws/book/1956/125",
          "report": 371
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "فَمَنْ وَجَدَ مِنْ ذَلِكَ شَيْئًا فَلْيَقُلْ",
    "sahih": {
      "book": "muslim",
      "n": 134,
      "shamela": 301,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 3276,
        "shamela": 5126,
        "quote": "فَلْيَسْتَعِذْ بِاللهِ وَلْيَنْتَهِ",
        "differs": [
          "فَلْيَسْتَعِذْ",
          "وَلْيَنْتَهِ"
        ]
      }
    ]
  },
  {
    "id": "sick-ruqya",
    "occasions": [
      "illness"
    ],
    "moment": "عند رقية المريض",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَاسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 133,
      "url": "https://shamela.ws/book/1956/131",
      "report": 386
    },
    "collections": [
      "صحيحيهما"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحيهما",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 133,
          "url": "https://shamela.ws/book/1956/131",
          "report": 386
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "يَمْسَحُ بِيَدِهِ الْيُمْنَى وَيَقُولُ",
    "sahih": {
      "book": "bukhari",
      "n": 5743,
      "shamela": 8594,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 5675,
        "shamela": 8491,
        "quote": "أَذْهِبِ الْبَاسَ رَبَّ النَّاسِ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا",
        "differs": [
          "أَذْهِبِ الْبَاسَ رَبَّ النَّاسِ"
        ]
      },
      {
        "book": "bukhari",
        "n": 5742,
        "shamela": 8593,
        "quote": "اللَّهُمَّ رَبَّ النَّاسِ، مُذْهِبَ الْبَاسِ، اشْفِ أَنْتَ الشَّافِي، لَا شَافِيَ إِلَّا أَنْتَ، شِفَاءً لَا يُغَادِرُ سَقَمًا",
        "differs": [
          "مُذْهِبَ",
          "لَا شَافِيَ إِلَّا أَنْتَ"
        ]
      }
    ]
  },
  {
    "id": "sick-soil",
    "occasions": [
      "illness"
    ],
    "moment": "عند رقية المريض",
    "content": {
      "kind": "text",
      "text": "بِسْمِ اللهِ تُرْبَةُ أَرْضِنَا، بِرِيقَةِ بَعْضِنَا، يُشْفَى سَقِيمُنَا، بِإِذْنِ رَبِّنَا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 133,
      "url": "https://shamela.ws/book/1956/131",
      "report": 385
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 133,
          "url": "https://shamela.ws/book/1956/131",
          "report": 385
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "كَانَ يَقُولُ لِلْمَرِيضِ",
    "sahih": {
      "book": "bukhari",
      "n": 5745,
      "shamela": 8596,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 5746,
        "shamela": 8597,
        "quote": "تُرْبَةُ أَرْضِنَا، وَرِيقَةُ بَعْضِنَا، يُشْفَى سَقِيمُنَا بِإِذْنِ رَبِّنَا",
        "differs": [
          "وَرِيقَةُ"
        ]
      },
      {
        "book": "muslim",
        "n": 2194,
        "shamela": 5650,
        "quote": "بِاسْمِ اللَّهِ. تُرْبَةُ أَرْضِنَا. بِرِيقَةِ بَعْضِنَا. لِيُشْفَى بِهِ سَقِيمُنَا. بِإِذْنِ رَبِّنَا",
        "differs": [
          "لِيُشْفَى بِهِ"
        ]
      }
    ]
  },
  {
    "id": "sick-gabriel",
    "occasions": [
      "illness"
    ],
    "moment": "عند رقية المريض",
    "content": {
      "kind": "text",
      "text": "بِاسْمِ اللَّهِ أَرْقِيكَ. مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ. مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ اللَّهُ يَشْفِيكَ. بِاسْمِ اللَّهِ أَرْقِيكَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 135,
      "url": "https://shamela.ws/book/1956/133",
      "report": 393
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
          "page": 135,
          "url": "https://shamela.ws/book/1956/133",
          "report": 393
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "يَا مُحَمَّدُ! اشْتَكَيْتَ؟ فَقَالَ \"نَعَمْ",
    "sahih": {
      "book": "muslim",
      "n": 2186,
      "shamela": 5631,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 2185,
        "shamela": 5630,
        "quote": "بِاسْمِ اللَّهِ يُبْرِيكَ. وَمِنْ كُلِّ دَاءٍ يَشْفِيكَ. وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ. وَشَرِّ كُلِّ ذِي عَيْنٍ",
        "differs": [
          "بِاسْمِ اللَّهِ يُبْرِيكَ. وَمِنْ كُلِّ دَاءٍ يَشْفِيكَ. وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ. وَشَرِّ كُلِّ ذِي عَيْنٍ"
        ]
      }
    ]
  },
  {
    "id": "pain-own",
    "occasions": [
      "illness"
    ],
    "moment": "إذا وجدت ألمًا في جسدك",
    "content": {
      "kind": "text",
      "text": "ضَعْ يَدَكَ عَلَى الَّذِي تَأَلَّمَ مِنْ جَسَدِكَ. وَقُلْ: بِاسْمِ اللَّهِ، ثَلَاثًا. وَقُلْ، سَبْعَ مَرَّاتٍ: أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 134,
      "url": "https://shamela.ws/book/1956/132",
      "report": 388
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
          "page": 134,
          "url": "https://shamela.ws/book/1956/132",
          "report": 388
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "شَكَا إِلَى رَسُولِ اللَّهِ",
    "instructionQuote": "ضَعْ يَدَكَ عَلَى الَّذِي تَأَلَّمَ مِنْ جَسَدِكَ. وَقُلْ: بِاسْمِ اللَّهِ، ثَلَاثًا. وَقُلْ، سَبْعَ مَرَّاتٍ: أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ",
    "sahih": {
      "book": "muslim",
      "n": 2202,
      "shamela": 5667,
      "also": []
    }
  },
  {
    "id": "sick-visit",
    "occasions": [
      "illness"
    ],
    "moment": "عند زيارة المريض",
    "content": {
      "kind": "text",
      "text": "لَا بَأْسَ، طَهُورٌ إِنْ شَاءَ اللهُ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 135,
      "url": "https://shamela.ws/book/1956/133",
      "report": 394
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
          "page": 135,
          "url": "https://shamela.ws/book/1956/133",
          "report": 394
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إِذَا دَخَلَ عَلَى مَرِيضٍ يَعُودُهُ",
    "sahih": {
      "book": "bukhari",
      "n": 5656,
      "shamela": 8462,
      "also": [
        {
          "book": "bukhari",
          "n": 3616,
          "shamela": 5537
        },
        {
          "book": "bukhari",
          "n": 5662,
          "shamela": 8472
        }
      ]
    }
  },
  {
    "id": "death-loss",
    "occasions": [
      "death"
    ],
    "moment": "إذا مات لك أحد",
    "content": {
      "kind": "text",
      "text": "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ. اللَّهُمَّ! أُجُرْنِي فِي مُصِيبَتِي وَأَخْلِفْ لِي خَيْرًا مِنْهَا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 145,
      "url": "https://shamela.ws/book/1956/143",
      "report": 427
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
          "page": 145,
          "url": "https://shamela.ws/book/1956/143",
          "report": 427
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "مَا مِنْ عَبْدٍ تُصِيبُهُ مُصِيبَةٌ فَيَقُولُ",
    "virtueQuote": "أَخْلَفَ لَهُ خَيْرًا مِنْهَا",
    "sahih": {
      "book": "muslim",
      "n": 918,
      "shamela": 2056,
      "also": []
    }
  },
  {
    "id": "death-condolence",
    "occasions": [
      "death"
    ],
    "moment": "عند التعزية",
    "content": {
      "kind": "text",
      "text": "إِنَّ لِلهِ مَا أَخَذَ وَلَهُ مَا أَعْطَى، وَكُلٌّ عِنْدَهُ بِأَجَلٍ مُسَمًّى، فَلْتَصْبِرْ وَلْتَحْتَسِبْ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 150,
      "url": "https://shamela.ws/book/1956/148",
      "report": 448
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 150,
          "url": "https://shamela.ws/book/1956/148",
          "report": 448
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "فَأَرْسَلَ يُقْرِئُ السَّلَامَ، وَيَقُولُ",
    "sahih": {
      "book": "bukhari",
      "n": 1284,
      "shamela": 2073,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 5655,
        "shamela": 8460,
        "quote": "إِنَّ لِلهِ مَا أَخَذَ وَمَا أَعْطَى وَكُلُّ شَيْءٍ عِنْدَهُ مُسَمًّى، فَلْتَحْتَسِبْ وَلْتَصْبِرْ",
        "differs": [
          "وَمَا أَعْطَى وَكُلُّ شَيْءٍ عِنْدَهُ مُسَمًّى",
          "فَلْتَحْتَسِبْ وَلْتَصْبِرْ"
        ]
      },
      {
        "book": "bukhari",
        "n": 6602,
        "shamela": 9865,
        "quote": "لِلهِ مَا أَخَذَ وَلِلَّهِ مَا أَعْطَى، كُلٌّ بِأَجَلٍ فَلْتَصْبِرْ وَلْتَحْتَسِبْ",
        "differs": [
          "لِلهِ مَا أَخَذَ وَلِلَّهِ مَا أَعْطَى، كُلٌّ بِأَجَلٍ"
        ]
      }
    ]
  },
  {
    "id": "death-funeral",
    "occasions": [
      "death"
    ],
    "moment": "في صلاة الجنازة",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ. وَأَكْرِمْ نُزُلَهُ. وَوَسِّعْ مُدْخَلَهُ وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ. وَنَقِّهِ مِنَ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الْأَبْيَضَ مِنَ الدَّنَسِ. وَأَبْدِلْهُ دَارًا خَيْرًا مِنْ دَارِهِ. وَأَهْلًا خَيْرًا مِنْ أَهْلِهِ وَزَوْجًا خَيْرًا مِنْ زَوْجِهِ. وَأَدْخِلْهُ الْجَنَّةَ وَأَعِذْهُ مِنْ عَذَابِ الْقَبْرِ (أَوْ مِنْ عَذَابِ النَّارِ)"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 157,
      "url": "https://shamela.ws/book/1956/155",
      "report": 458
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
          "page": 157,
          "url": "https://shamela.ws/book/1956/155",
          "report": 458
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "صَلَّى رَسُولُ اللَّهِ ﷺ عَلَى جَنَازَةٍ",
    "sahih": {
      "book": "muslim",
      "n": 963,
      "shamela": 2164,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 963,
        "shamela": 2166,
        "quote": "اللَّهُمَّ! اغْفِرْ لَهُ وَارْحَمْهُ. وَاعْفُ عَنْهُ وَعَافِهِ. وَأَكْرِمْ نُزُلَهُ. وَوَسِّعْ مُدْخَلَهُ. وَاغْسِلْهُ بِمَاءٍ وَثَلْجٍ وَبَرَدٍ. وَنَقِّهِ مِنَ الْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ. وَأَبْدِلْهُ دَارًا خَيْرًا مِنْ دَارِهِ. وَأَهْلًا خَيْرًا مِنْ أَهْلِهِ. وَزَوْجًا خَيْرًا مِنْ زَوْجِهِ. وَقِهِ فِتْنَةَ الْقَبْرِ وَعَذَابَ النَّارِ",
        "differs": [
          "بِمَاءٍ وَثَلْجٍ وَبَرَدٍ",
          "وَقِهِ فِتْنَةَ الْقَبْرِ وَعَذَابَ النَّارِ"
        ]
      }
    ]
  },
  {
    "id": "graves-visit",
    "occasions": [
      "death"
    ],
    "moment": "عند زيارة القبور",
    "content": {
      "kind": "text",
      "text": "السَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ، مِنَ الْمُؤْمِنِينَ وَالْمُسْلِمِينَ. وَإِنَّا، إِنْ شَاءَ اللَّهُ، لَلَاحِقُونَ. أَسْأَلُ اللَّهَ لَنَا وَلَكُمُ الْعَافِيَةَ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 168,
      "url": "https://shamela.ws/book/1956/166",
      "report": 486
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
          "page": 168,
          "url": "https://shamela.ws/book/1956/166",
          "report": 486
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إِذَا خَرَجُوا إِلَى الْمَقَابِرِ",
    "sahih": {
      "book": "muslim",
      "n": 975,
      "shamela": 2189,
      "also": []
    },
    "narrations": [
      {
        "book": "muslim",
        "n": 974,
        "shamela": 2187,
        "quote": "السَّلَامُ عَلَيْكُمْ دَارَ قَوْمٍ مُؤْمِنِينَ. وَأَتَاكُمْ مَا تُوعَدُونَ غَدًا. مُؤَجَّلُونَ. وَإِنَّا، إِنْ شَاءَ اللَّهُ، بِكُمْ لَاحِقُونَ. اللَّهُمَّ! اغْفِرْ لِأَهْلِ بَقِيعِ الْغَرْقَدِ",
        "differs": [
          "دَارَ قَوْمٍ مُؤْمِنِينَ. وَأَتَاكُمْ مَا تُوعَدُونَ غَدًا. مُؤَجَّلُونَ",
          "بِكُمْ لَاحِقُونَ. اللَّهُمَّ! اغْفِرْ لِأَهْلِ بَقِيعِ الْغَرْقَدِ"
        ]
      },
      {
        "book": "muslim",
        "n": 249,
        "shamela": 530,
        "quote": "السَّلَامُ عَلَيْكُمْ دَارَ قَوْمٍ مُؤْمِنِينَ. وَإِنَّا، إِنْ شَاءَ اللَّهُ، بِكُمْ لَاحِقُونَ",
        "differs": [
          "دَارَ قَوْمٍ مُؤْمِنِينَ",
          "بِكُمْ لَاحِقُونَ"
        ]
      }
    ]
  },
  {
    "id": "wind",
    "occasions": [
      "weather"
    ],
    "moment": "إذا اشتدت الريح",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ! إِنِّي أَسْأَلُكَ خَيْرَهَا، وَخَيْرَ مَا فِيهَا، وَخَيْرَ مَا أُرْسِلَتْ بِهِ. وَأَعُوذُ بِكَ مِنْ شَرِّهَا، وَشَرِّ مَا فِيهَا، وَشَرِّ مَا أُرْسِلَتْ بِهِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 178,
      "url": "https://shamela.ws/book/1956/176",
      "report": 512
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
          "page": 178,
          "url": "https://shamela.ws/book/1956/176",
          "report": 512
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "إِذَا عَصَفَتِ الرِّيحُ قَالَ",
    "sahih": {
      "book": "muslim",
      "n": 899,
      "shamela": 2012,
      "also": []
    }
  },
  {
    "id": "rain-seen",
    "occasions": [
      "weather"
    ],
    "moment": "عند رؤية المطر",
    "content": {
      "kind": "text",
      "text": "صَيِّبًا نَافِعًا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 181,
      "url": "https://shamela.ws/book/1956/179",
      "report": 526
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
          "page": 181,
          "url": "https://shamela.ws/book/1956/179",
          "report": 526
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "كَانَ إِذَا رَأَى الْمَطَرَ قَالَ",
    "sahih": {
      "book": "bukhari",
      "n": 1032,
      "shamela": 1682,
      "also": []
    }
  },
  {
    "id": "rain-after",
    "occasions": [
      "weather"
    ],
    "moment": "بعد نزول المطر",
    "content": {
      "kind": "text",
      "text": "مُطِرْنَا بِفَضْلِ اللهِ وَرَحْمَتِهِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 182,
      "url": "https://shamela.ws/book/1956/180",
      "report": 529
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 182,
          "url": "https://shamela.ws/book/1956/180",
          "report": 529
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "عَلَى إِثْرِ سَمَاءٍ كَانَتْ مِنَ اللَّيْلَةِ",
    "virtueQuote": "فَذَلِكَ مُؤْمِنٌ بِي وَكَافِرٌ بِالْكَوْكَبِ",
    "sahih": {
      "book": "bukhari",
      "n": 846,
      "shamela": 1388,
      "also": [
        {
          "book": "bukhari",
          "n": 1038,
          "shamela": 1693
        },
        {
          "book": "muslim",
          "n": 71,
          "shamela": 194
        }
      ]
    }
  },
  {
    "id": "rain-ask",
    "occasions": [
      "weather"
    ],
    "moment": "عند طلب المطر",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ أَغِثْنَا، اللَّهُمَّ أَغِثْنَا، اللَّهُمَّ أَغِثْنَا"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 182,
      "url": "https://shamela.ws/book/1956/180",
      "report": 530
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 182,
          "url": "https://shamela.ws/book/1956/180",
          "report": 530
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "فَادْعُ اللهَ يُغِيثُنَا",
    "sahih": {
      "book": "bukhari",
      "n": 1014,
      "shamela": 1649,
      "also": [
        {
          "book": "muslim",
          "n": 897,
          "shamela": 2005
        }
      ]
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 1013,
        "shamela": 1647,
        "quote": "اللَّهُمَّ اسْقِنَا، اللَّهُمَّ اسْقِنَا، اللَّهُمَّ اسْقِنَا",
        "differs": [
          "اسْقِنَا"
        ]
      }
    ],
    "reportFixes": [
      {
        "printed": "علينا،",
        "reads": "علينا، اللَّهُمَّ على الآكام",
        "quote": "عَلَيْنا، اللَّهُمَّ على الآكام",
        "citation": {
          "source": "adhkar-nawawi-mustu",
          "volume": 1,
          "page": 304,
          "url": "https://shamela.ws/book/13566/286",
          "report": 530
        }
      }
    ]
  },
  {
    "id": "rain-harm",
    "occasions": [
      "weather"
    ],
    "moment": "إذا خيف ضرر المطر",
    "content": {
      "kind": "text",
      "text": "اللَّهُمَّ حَوَالَيْنَا وَلَا عَلَيْنَا، اللَّهُمَّ عَلَى الْآكَامِ وَالظِّرَابِ، وَبُطُونِ الْأَوْدِيَةِ وَمَنَابِتِ الشَّجَرِ"
    },
    "citation": {
      "source": "adhkar-nawawi",
      "volume": 1,
      "page": 182,
      "url": "https://shamela.ws/book/1956/180",
      "report": 530
    },
    "collections": [
      "صحيحي البخاري ومسلم"
    ],
    "grades": [
      {
        "rank": "in-sahih",
        "scholar": "البخاري ومسلم",
        "quote": "صحيحي البخاري ومسلم",
        "citation": {
          "source": "adhkar-nawawi",
          "volume": 1,
          "page": 182,
          "url": "https://shamela.ws/book/1956/180",
          "report": 530
        },
        "reportedBy": "النووي"
      }
    ],
    "occasionQuote": "فَادْعُ اللهَ يُمْسِكْهَا عَنَّا",
    "sahih": {
      "book": "bukhari",
      "n": 1014,
      "shamela": 1649,
      "also": []
    },
    "narrations": [
      {
        "book": "bukhari",
        "n": 1013,
        "shamela": 1647,
        "quote": "اللَّهُمَّ حَوَالَيْنَا وَلَا عَلَيْنَا، اللَّهُمَّ عَلَى الْآكَامِ وَالْجِبَالِ، وَالْآجَامِ وَالظِّرَابِ، وَالْأَوْدِيَةِ وَمَنَابِتِ الشَّجَرِ",
        "differs": [
          "وَالْجِبَالِ، وَالْآجَامِ",
          "وَالْأَوْدِيَةِ"
        ]
      }
    ],
    "reportFixes": [
      {
        "printed": "علينا،",
        "reads": "علينا، اللَّهُمَّ على الآكام",
        "quote": "عَلَيْنا، اللَّهُمَّ على الآكام",
        "citation": {
          "source": "adhkar-nawawi-mustu",
          "volume": 1,
          "page": 304,
          "url": "https://shamela.ws/book/13566/286",
          "report": 530
        }
      }
    ]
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

export const narrationWords = (narration: DhikrNarration, text: string): Passage => ('book' in narration ? sahihWords(narration, text) : citedWords(narration.citation, text));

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

export const dhikrSayingParts = (item: Dhikr): readonly string[] => (item.content.kind === 'text' ? item.content.parts ?? [item.content.text] : []);

const quranLine = (ranges: readonly { surah: number; from: number; to: number }[]) =>
  ranges.map(range => `${surahName(range.surah)} ${num(range.from)}${range.to > range.from ? `–${num(range.to)}` : ''}`).join('، ');

export const dhikrPlaces = (item: Dhikr): string | undefined => (item.content.kind === 'quran' ? quranLine(item.content.ranges) : undefined);

export const dhikrLabel = (item: Dhikr): string => dhikrPlaces(item) ?? (item.content.kind === 'text' ? item.content.text : '');

export const dhikrMatches = (item: Dhikr, pattern: RegExp): boolean =>
  new RegExp(pattern.source).test([dhikrLabel(item), item.moment ?? '', item.occasionQuote, item.virtueQuote ?? ''].join(' '));
