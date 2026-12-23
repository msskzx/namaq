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
  me -- "بين عدة أشخاص" --> out5["بين عدة أشخاص"]
  me -- "حياتهم معًا" --> out6["حياتهم جنبًا إلى جنب"]
```

## Ways in

- The tab bar's «التراجم».
- [الرئيسية](home.md)
- [مدونتي](library.md)
- [حياتهم جنبًا إلى جنب](life.md)
- [النسب](nasab.md)
- [الترجمة](person.md)
- [آيات في الشخص](person-ayat.md)
- [بين عدة أشخاص](between.md)
- [الصلات](ties.md)
- [المناقب](virtues.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:22](../../mobile/src/components/tarajim/PersonCards.tsx#L22) |
| `TarajimScreen` | قصص السيرة | [قصص السيرة](stories.md) | [screens/tarajim.tsx:54](../../mobile/src/screens/tarajim.tsx#L54) |
|  | الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [screens/tarajim.tsx:55](../../mobile/src/screens/tarajim.tsx#L55) |
|  | كل التراجم | [كل التراجم](people.md) | [screens/tarajim.tsx:59](../../mobile/src/screens/tarajim.tsx#L59) |
|  | (way) | [كل التراجم](people.md) | [screens/tarajim.tsx:60](../../mobile/src/screens/tarajim.tsx#L60) |
|  | النسب | [النسب](nasab.md) | [screens/tarajim.tsx:64](../../mobile/src/screens/tarajim.tsx#L64) |
|  | بين عدة أشخاص | [بين عدة أشخاص](between.md) | [screens/tarajim.tsx:65](../../mobile/src/screens/tarajim.tsx#L65) |
|  | حياتهم معًا | [حياتهم جنبًا إلى جنب](life.md) | [screens/tarajim.tsx:66](../../mobile/src/screens/tarajim.tsx#L66) |

## Sheets

None of its own.
