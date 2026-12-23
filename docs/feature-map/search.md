# البحث

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/search.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["البحث"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
```

## Ways in

- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `KINDS` | السور | [الآيات](ayat.md) | [components/SearchKinds.tsx:9](../../mobile/src/components/SearchKinds.tsx#L9) |
|  | كل التراجم | [كل التراجم](people.md) | [components/SearchKinds.tsx:10](../../mobile/src/components/SearchKinds.tsx#L10) |
|  | الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/SearchKinds.tsx:11](../../mobile/src/components/SearchKinds.tsx#L11) |
|  | الحديث | [الحديث](hadith.md) | [components/SearchKinds.tsx:12](../../mobile/src/components/SearchKinds.tsx#L12) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/SearchKinds.tsx:13](../../mobile/src/components/SearchKinds.tsx#L13) |
| `HitRow` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:63](../../mobile/src/components/SearchResults.tsx#L63) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:70](../../mobile/src/components/SearchResults.tsx#L70) |
|  | ‹›، ‹› مرة | [الكلمة](word.md) | [components/SearchResults.tsx:79](../../mobile/src/components/SearchResults.tsx#L79) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:86](../../mobile/src/components/SearchResults.tsx#L86) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:92](../../mobile/src/components/SearchResults.tsx#L92) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:99](../../mobile/src/components/SearchResults.tsx#L99) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:100](../../mobile/src/components/SearchResults.tsx#L100) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:100](../../mobile/src/components/SearchResults.tsx#L100) |
|  | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/SearchResults.tsx:100](../../mobile/src/components/SearchResults.tsx#L100) |
|  | (onPress) | [الترجمة](person.md) | [components/SearchResults.tsx:107](../../mobile/src/components/SearchResults.tsx#L107) |
|  | (onPress) | [الغزوة](battle.md) | [components/SearchResults.tsx:107](../../mobile/src/components/SearchResults.tsx#L107) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:115](../../mobile/src/components/SearchResults.tsx#L115) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:116](../../mobile/src/components/SearchResults.tsx#L116) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:116](../../mobile/src/components/SearchResults.tsx#L116) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:128](../../mobile/src/components/SearchResults.tsx#L128) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:140](../../mobile/src/components/SearchResults.tsx#L140) |
|  | ([title, line, open]) | [المصطلح](term.md) | [components/SearchResults.tsx:146](../../mobile/src/components/SearchResults.tsx#L146) |
|  | ([title, line, open]) | [مصطلحات الحديث](hadith-terms.md) | [components/SearchResults.tsx:147](../../mobile/src/components/SearchResults.tsx#L147) |
|  | ([title, line, open]) | [فواتح السور](openings.md) | [components/SearchResults.tsx:148](../../mobile/src/components/SearchResults.tsx#L148) |
|  | ([title, line, open]) | [الأقسام](oaths.md) | [components/SearchResults.tsx:149](../../mobile/src/components/SearchResults.tsx#L149) |
|  | ([title, line, open]) | [المشهد](scene.md) | [components/SearchResults.tsx:150](../../mobile/src/components/SearchResults.tsx#L150) |
|  | ‹›، ‹› | [القراءات](qiraat.md) | [components/SearchResults.tsx:160](../../mobile/src/components/SearchResults.tsx#L160) |
|  | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/SearchResults.tsx:169](../../mobile/src/components/SearchResults.tsx#L169) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:177](../../mobile/src/components/SearchResults.tsx#L177) |

## Sheets

None of its own.
