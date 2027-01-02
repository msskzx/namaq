# التراجم

`mobile/src/app/(tabs)/(tarajim)/tarajim.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["التراجم"]
  style me stroke-width:3px
  me -- "…" --> out0["الترجمة"]
  me -- "قصص السيرة" --> out1["قصص السيرة"]
  me -- "الغزوات والمعارك" --> out2["الغزوات والمعارك"]
  me -- "الخريطة" --> out3["الخريطة"]
  me -- "كل التراجم" --> out4["كل التراجم"]
  me -- "النسب" --> out5["النسب"]
  me -- "العلاقات" --> out6["العلاقات"]
  me -- "حياتهم معًا" --> out7["حياتهم معًا"]
```

## Ways in

- The tab bar's «التراجم».
- [الرئيسية](home.md)
- [مدونتي](library.md)
- [حياتهم معًا](life.md)
- [النسب](nasab.md)
- [الترجمة](person.md)
- [آيات في الشخص](person-ayat.md)
- [قسم من الترجمة](person-part.md)
- [ألقابه](person-titles.md)
- [العلاقات](between.md)
- [الصلات](ties.md)
- [المناقب](virtues.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `PersonRow` | (way) | [الترجمة](person.md) | [components/tarajim/PersonRows.tsx:44](../../mobile/src/components/tarajim/PersonRows.tsx#L44) |
| `ProphetCard` | ‹›، ‹› | [الترجمة](person.md) | [components/tarajim/ProphetCard.tsx:17](../../mobile/src/components/tarajim/ProphetCard.tsx#L17) |
| `EVENTS` | قصص السيرة | [قصص السيرة](stories.md) | [screens/tarajim.tsx:23](../../mobile/src/screens/tarajim.tsx#L23) |
|  | الغزوات والمعارك | [الغزوات والمعارك](battles.md) | [screens/tarajim.tsx:24](../../mobile/src/screens/tarajim.tsx#L24) |
|  | الخريطة | [الخريطة](atlas.md) | [screens/tarajim.tsx:25](../../mobile/src/screens/tarajim.tsx#L25) |
| `PEOPLE` | كل التراجم | [كل التراجم](people.md) | [screens/tarajim.tsx:28](../../mobile/src/screens/tarajim.tsx#L28) |
|  | النسب | [النسب](nasab.md) | [screens/tarajim.tsx:29](../../mobile/src/screens/tarajim.tsx#L29) |
|  | العلاقات | [العلاقات](between.md) | [screens/tarajim.tsx:30](../../mobile/src/screens/tarajim.tsx#L30) |
|  | حياتهم معًا | [حياتهم معًا](life.md) | [screens/tarajim.tsx:31](../../mobile/src/screens/tarajim.tsx#L31) |

## Sheets

None of its own.
