# صفحة الآية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ayah.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["صفحة الآية"]
  style me stroke-width:3px
  in0(["آيات السورة"]) --> me
  in1(["الآيات"]) --> me
  in2(["مدونتي"]) --> me
  in3(["الرئيسية"]) --> me
  in4(["الغزوات والمعارك"]) --> me
  in5(["صفحة الموضع"]) --> me
  in6(["آيات في الشخص"]) --> me
  in7(["حديث الصحيح"]) --> me
  me -.-> sheet0{{"NoteSheet"}}
```

## Ways in

- [آيات السورة](ayat-surah.md)
- [الآيات](ayat.md)
- [مدونتي](library.md)
- [الرئيسية](home.md)
- [الغزوات والمعارك](atlas.md)
- [صفحة الموضع](place.md)
- [آيات في الشخص](person-ayat.md)
- [حديث الصحيح](hadith-sahih.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:41](../../mobile/src/screens/ayah.tsx#L41) |
| `AyahPage` | (doors) | [قسم من الآية](ayah-part.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [المشهد](scene.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [القصة](story.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [الكتاب](book.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [الترجمة](person.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [مقارنة السور](compare.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [القراءات](qiraat.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [نوع من فواتح السور](opening-kind.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [نوع من الأقسام](oath-part.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (doors) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:57](../../mobile/src/screens/ayah.tsx#L57) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:77](../../mobile/src/screens/ayah.tsx#L77) |

## Sheets

- `NoteSheet`
