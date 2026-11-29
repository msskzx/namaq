# البحث

`mobile/src/app/(tabs)/(home)/search.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["البحث"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  me -.-> sheet0{{"WordSheet"}}
```

## Ways in

- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HitRow` | (onPress) | [المصحف](read.md) | [components/SearchResults.tsx:48](../../mobile/src/components/SearchResults.tsx#L48) |
|  | (onPress) | [المصحف](read.md) | [components/SearchResults.tsx:55](../../mobile/src/components/SearchResults.tsx#L55) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:69](../../mobile/src/components/SearchResults.tsx#L69) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:75](../../mobile/src/components/SearchResults.tsx#L75) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:82](../../mobile/src/components/SearchResults.tsx#L82) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:83](../../mobile/src/components/SearchResults.tsx#L83) |
|  | (onPress) | [قصص السيرة](stories.md) | [components/SearchResults.tsx:83](../../mobile/src/components/SearchResults.tsx#L83) |
|  | (onPress) | [الترجمة](person.md) | [components/SearchResults.tsx:90](../../mobile/src/components/SearchResults.tsx#L90) |
|  | (onPress) | [الغزوة](battle.md) | [components/SearchResults.tsx:90](../../mobile/src/components/SearchResults.tsx#L90) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:97](../../mobile/src/components/SearchResults.tsx#L97) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:97](../../mobile/src/components/SearchResults.tsx#L97) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:97](../../mobile/src/components/SearchResults.tsx#L97) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:108](../../mobile/src/components/SearchResults.tsx#L108) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:118](../../mobile/src/components/SearchResults.tsx#L118) |
|  | (onPress) | [المصحف](read.md) | [components/SearchResults.tsx:124](../../mobile/src/components/SearchResults.tsx#L124) |
| `WordView` | (open) | [المصحف](read.md) | [components/WordSheet.tsx:111](../../mobile/src/components/WordSheet.tsx#L111) |

## Sheets

- `WordSheet`
