# صفحة الآية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ayah.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["صفحة الآية"]
  style me stroke-width:3px
  me -.-> sheet0{{"MoreMenu"}}
  me -.-> sheet1{{"NoteSheet"}}
  me -.-> sheet2{{"TopicSheet"}}
```

## Ways in

- [آيات السورة](ayat-surah.md)
- [الآيات](ayat.md)
- [المصطلح](term.md)
- [مدونتي](library.md)
- [الرئيسية](home.md)
- [نوع من فواتح السور](opening-kind.md)
- [فواتح السور](openings.md)
- [الغزوات والمعارك](atlas.md)
- [صفحة الموضع](place.md)
- [آيات في الشخص](person-ayat.md)
- [حديث الصحيح](hadith-sahih.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:177](../../mobile/src/components/battles/BattleParts.tsx#L177) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:52](../../mobile/src/components/scenes/SceneCard.tsx#L52) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:92](../../mobile/src/screens/ayah.tsx#L92) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:99](../../mobile/src/screens/ayah.tsx#L99) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:130](../../mobile/src/screens/ayah.tsx#L130) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:132](../../mobile/src/screens/ayah.tsx#L132) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:138](../../mobile/src/screens/ayah.tsx#L138) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:139](../../mobile/src/screens/ayah.tsx#L139) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:182](../../mobile/src/screens/ayah.tsx#L182) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:203](../../mobile/src/screens/ayah.tsx#L203) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:216](../../mobile/src/screens/ayah.tsx#L216) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:218](../../mobile/src/screens/ayah.tsx#L218) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:229](../../mobile/src/screens/ayah.tsx#L229) |
|  | افتح «‹›» في فواتح السور | [نوع من فواتح السور](opening-kind.md) | [screens/ayah.tsx:237](../../mobile/src/screens/ayah.tsx#L237) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:249](../../mobile/src/screens/ayah.tsx#L249) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:259](../../mobile/src/screens/ayah.tsx#L259) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:282](../../mobile/src/screens/ayah.tsx#L282) |
|  | (open) | [صفحة الموضع](place.md) | [screens/ayah.tsx:298](../../mobile/src/screens/ayah.tsx#L298) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:313](../../mobile/src/screens/ayah.tsx#L313) |
| `OathPart` | افتح ‹› في الأقسام | [نوع من الأقسام](oath-part.md) | [screens/ayah.tsx:325](../../mobile/src/screens/ayah.tsx#L325) |
| `ProphetPart` | افتح مشهد الآية في ‹› | [المشهد](scene.md) | [screens/ayah.tsx:350](../../mobile/src/screens/ayah.tsx#L350) |
|  | ‹› كاملة | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:351](../../mobile/src/screens/ayah.tsx#L351) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayah.tsx:368](../../mobile/src/screens/ayah.tsx#L368) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:368](../../mobile/src/screens/ayah.tsx#L368) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:384](../../mobile/src/screens/ayah.tsx#L384) |
| `WordsPart` | (open) | [الكلمة](word.md) | [screens/ayah.tsx:398](../../mobile/src/screens/ayah.tsx#L398) |

## Sheets

- `MoreMenu`
- `NoteSheet`
- `TopicSheet`
