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
- [شبكة الصلات](between.md)
- [الصلات](ties.md)
- [المناقب](virtues.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:36](../../mobile/src/components/tarajim/PersonCards.tsx#L36) |
| `ProphetCard` | ‹›، ‹› | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:48](../../mobile/src/components/tarajim/PersonCards.tsx#L48) |
| `FIRST` | قصص السيرة | [قصص السيرة](stories.md) | [screens/tarajim.tsx:28](../../mobile/src/screens/tarajim.tsx#L28) |
|  | الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [screens/tarajim.tsx:29](../../mobile/src/screens/tarajim.tsx#L29) |
| `PEOPLE` | كل التراجم | [كل التراجم](people.md) | [screens/tarajim.tsx:32](../../mobile/src/screens/tarajim.tsx#L32) |
|  | (way) | [كل التراجم](people.md) | [screens/tarajim.tsx:33](../../mobile/src/screens/tarajim.tsx#L33) |
| `TOGETHER` | النسب | [النسب](nasab.md) | [screens/tarajim.tsx:36](../../mobile/src/screens/tarajim.tsx#L36) |
|  | شبكة الصلات | [شبكة الصلات](between.md) | [screens/tarajim.tsx:37](../../mobile/src/screens/tarajim.tsx#L37) |
|  | حياتهم معًا | [حياتهم معًا](life.md) | [screens/tarajim.tsx:38](../../mobile/src/screens/tarajim.tsx#L38) |

## Sheets

None of its own.
