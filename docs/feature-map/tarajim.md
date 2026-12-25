# التراجم

`mobile/src/app/(tabs)/(tarajim)/tarajim.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["التراجم"]
  style me stroke-width:3px
  me -- "…" --> out0["الترجمة"]
  me -- "النسب" --> out1["النسب"]
  me -- "شبكة الصلات" --> out2["شبكة الصلات"]
  me -- "حياتهم معًا" --> out3["حياتهم جنبًا إلى جنب"]
  me -- "قصص السيرة" --> out4["قصص السيرة"]
  me -- "الغزوات والمعارك" --> out5["الغزوات والمعارك"]
  me -- "كل التراجم" --> out6["كل التراجم"]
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
| `TOGETHER` | النسب | [النسب](nasab.md) | [screens/tarajim.tsx:25](../../mobile/src/screens/tarajim.tsx#L25) |
|  | شبكة الصلات | [شبكة الصلات](between.md) | [screens/tarajim.tsx:26](../../mobile/src/screens/tarajim.tsx#L26) |
|  | حياتهم معًا | [حياتهم جنبًا إلى جنب](life.md) | [screens/tarajim.tsx:27](../../mobile/src/screens/tarajim.tsx#L27) |
| `TarajimScreen` | قصص السيرة | [قصص السيرة](stories.md) | [screens/tarajim.tsx:60](../../mobile/src/screens/tarajim.tsx#L60) |
|  | الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [screens/tarajim.tsx:61](../../mobile/src/screens/tarajim.tsx#L61) |
|  | كل التراجم | [كل التراجم](people.md) | [screens/tarajim.tsx:65](../../mobile/src/screens/tarajim.tsx#L65) |
|  | (way) | [كل التراجم](people.md) | [screens/tarajim.tsx:66](../../mobile/src/screens/tarajim.tsx#L66) |

## Sheets

None of its own.
