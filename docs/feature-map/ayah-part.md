# قسم من الآية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ayah-part.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قسم من الآية"]
  style me stroke-width:3px
  in0(["المصطلح"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["مدونتي"]) --> me
  in3(["نوع من فواتح السور"]) --> me
  in4(["فواتح السور"]) --> me
  in5(["صفحة الآية"]) --> me
  me -.-> sheet0{{"MoreMenu"}}
```

## Ways in

- [المصطلح](term.md)
- [الرئيسية](home.md)
- [مدونتي](library.md)
- [نوع من فواتح السور](opening-kind.md)
- [فواتح السور](openings.md)
- [صفحة الآية](ayah.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:52](../../mobile/src/components/scenes/SceneCard.tsx#L52) |
| `PartView` | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayahPart.tsx:89](../../mobile/src/screens/ayahPart.tsx#L89) |
|  | (links) | [المشهد](scene.md) | [screens/ayahPart.tsx:98](../../mobile/src/screens/ayahPart.tsx#L98) |
|  | (links) | [قصة النبي](prophets-slug.md) | [screens/ayahPart.tsx:98](../../mobile/src/screens/ayahPart.tsx#L98) |
|  | (links) | [القصة](story.md) | [screens/ayahPart.tsx:98](../../mobile/src/screens/ayahPart.tsx#L98) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayahPart.tsx:107](../../mobile/src/screens/ayahPart.tsx#L107) |
| `PeoplePart` | افتح ‹› | [الترجمة](person.md) | [screens/ayahPart.tsx:127](../../mobile/src/screens/ayahPart.tsx#L127) |
| `EVENT_PAGE` | (battle) | [الغزوة](battle.md) | [screens/ayahPart.tsx:135](../../mobile/src/screens/ayahPart.tsx#L135) |
|  | (story) | [القصة](story.md) | [screens/ayahPart.tsx:135](../../mobile/src/screens/ayahPart.tsx#L135) |
| `PlacePart` | (open) | [صفحة الموضع](place.md) | [screens/ayahPart.tsx:142](../../mobile/src/screens/ayahPart.tsx#L142) |
| `OathPart` | افتح ‹› في صفحة القَسَم | [نوع من القَسَم](oath-part.md) | [screens/ayahPart.tsx:176](../../mobile/src/screens/ayahPart.tsx#L176) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayahPart.tsx:207](../../mobile/src/screens/ayahPart.tsx#L207) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayahPart.tsx:207](../../mobile/src/screens/ayahPart.tsx#L207) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayahPart.tsx:223](../../mobile/src/screens/ayahPart.tsx#L223) |
| `WordsPart` | (open) | [الكلمة](word.md) | [screens/ayahPart.tsx:237](../../mobile/src/screens/ayahPart.tsx#L237) |

## Sheets

- `MoreMenu`
