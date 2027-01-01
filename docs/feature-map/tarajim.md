# التراجم

`mobile/src/app/(tabs)/(tarajim)/tarajim.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["التراجم"]
  style me stroke-width:3px
  me -- "…" --> out0["الترجمة"]
  me -- "قصص السيرة" --> out1["قصص السيرة"]
  me -- "الغزوات والمعارك" --> out2["الغزوات والمعارك"]
  me -- "كل التراجم" --> out3["كل التراجم"]
  me -- "النسب" --> out4["النسب"]
  me -- "العلاقات" --> out5["العلاقات"]
  me -- "حياتهم معًا" --> out6["حياتهم معًا"]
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
| `FIRST` | قصص السيرة | [قصص السيرة](stories.md) | [screens/tarajim.tsx:29](../../mobile/src/screens/tarajim.tsx#L29) |
|  | الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [screens/tarajim.tsx:30](../../mobile/src/screens/tarajim.tsx#L30) |
| `PEOPLE` | كل التراجم | [كل التراجم](people.md) | [screens/tarajim.tsx:33](../../mobile/src/screens/tarajim.tsx#L33) |
|  | (way) | [كل التراجم](people.md) | [screens/tarajim.tsx:34](../../mobile/src/screens/tarajim.tsx#L34) |
| `TOGETHER` | النسب | [النسب](nasab.md) | [screens/tarajim.tsx:37](../../mobile/src/screens/tarajim.tsx#L37) |
|  | العلاقات | [العلاقات](between.md) | [screens/tarajim.tsx:38](../../mobile/src/screens/tarajim.tsx#L38) |
|  | حياتهم معًا | [حياتهم معًا](life.md) | [screens/tarajim.tsx:39](../../mobile/src/screens/tarajim.tsx#L39) |

## Sheets

None of its own.
