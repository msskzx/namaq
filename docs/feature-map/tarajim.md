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
  me -- "شبكة الصلات" --> out5["شبكة الصلات"]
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
- [شبكة الصلات](between.md)
- [الصلات](ties.md)
- [المناقب](virtues.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:34](../../mobile/src/components/tarajim/PersonCards.tsx#L34) |
| `TarajimScreen` | قصص السيرة | [قصص السيرة](stories.md) | [screens/tarajim.tsx:56](../../mobile/src/screens/tarajim.tsx#L56) |
|  | الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [screens/tarajim.tsx:57](../../mobile/src/screens/tarajim.tsx#L57) |
|  | كل التراجم | [كل التراجم](people.md) | [screens/tarajim.tsx:61](../../mobile/src/screens/tarajim.tsx#L61) |
|  | (way) | [كل التراجم](people.md) | [screens/tarajim.tsx:62](../../mobile/src/screens/tarajim.tsx#L62) |
|  | النسب | [النسب](nasab.md) | [screens/tarajim.tsx:66](../../mobile/src/screens/tarajim.tsx#L66) |
|  | شبكة الصلات | [شبكة الصلات](between.md) | [screens/tarajim.tsx:67](../../mobile/src/screens/tarajim.tsx#L67) |
|  | حياتهم معًا | [حياتهم جنبًا إلى جنب](life.md) | [screens/tarajim.tsx:68](../../mobile/src/screens/tarajim.tsx#L68) |

## Sheets

None of its own.
