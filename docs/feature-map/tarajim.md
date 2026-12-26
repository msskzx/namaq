# التراجم

`mobile/src/app/(tabs)/(tarajim)/tarajim.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["التراجم"]
  style me stroke-width:3px
  me -- "…" --> out0["الترجمة"]
  me -- "النسب" --> out1["النسب"]
  me -- "شبكة الصلات" --> out2["شبكة الصلات"]
  me -- "حياتهم معًا" --> out3["حياتهم معًا"]
  me -- "قصص السيرة" --> out4["قصص السيرة"]
  me -- "الغزوات والمعارك" --> out5["الغزوات والمعارك"]
  me -- "كل التراجم" --> out6["كل التراجم"]
```

## Ways in

- The tab bar's «التراجم».
- [الرئيسية](home.md)
- [مدونتي](library.md)
- [حياتهم معًا](life.md)
- [النسب](nasab.md)
- [الترجمة](person.md)
- [آيات في الشخص](person-ayat.md)
- [شبكة الصلات](between.md)
- [الصلات](ties.md)
- [المناقب](virtues.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:35](../../mobile/src/components/tarajim/PersonCards.tsx#L35) |
| `ProphetCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:53](../../mobile/src/components/tarajim/PersonCards.tsx#L53) |
| `TOGETHER` | النسب | [النسب](nasab.md) | [screens/tarajim.tsx:27](../../mobile/src/screens/tarajim.tsx#L27) |
|  | شبكة الصلات | [شبكة الصلات](between.md) | [screens/tarajim.tsx:28](../../mobile/src/screens/tarajim.tsx#L28) |
|  | حياتهم معًا | [حياتهم معًا](life.md) | [screens/tarajim.tsx:29](../../mobile/src/screens/tarajim.tsx#L29) |
| `TarajimScreen` | قصص السيرة | [قصص السيرة](stories.md) | [screens/tarajim.tsx:63](../../mobile/src/screens/tarajim.tsx#L63) |
|  | الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [screens/tarajim.tsx:64](../../mobile/src/screens/tarajim.tsx#L64) |
|  | كل التراجم | [كل التراجم](people.md) | [screens/tarajim.tsx:68](../../mobile/src/screens/tarajim.tsx#L68) |
|  | (way) | [كل التراجم](people.md) | [screens/tarajim.tsx:69](../../mobile/src/screens/tarajim.tsx#L69) |

## Sheets

None of its own.
