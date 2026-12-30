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
- [خريطة أماكنه](person-map.md)
- [قسم من الترجمة](person-part.md)
- [شبكة الصلات](between.md)
- [الصلات](ties.md)
- [المناقب](virtues.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:36](../../mobile/src/components/tarajim/PersonCards.tsx#L36) |
| `ProphetCard` | ‹›، ‹› | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:48](../../mobile/src/components/tarajim/PersonCards.tsx#L48) |
| `FIRST` | قصص السيرة | [قصص السيرة](stories.md) | [screens/tarajim.tsx:30](../../mobile/src/screens/tarajim.tsx#L30) |
|  | الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [screens/tarajim.tsx:31](../../mobile/src/screens/tarajim.tsx#L31) |
| `PEOPLE` | كل التراجم | [كل التراجم](people.md) | [screens/tarajim.tsx:34](../../mobile/src/screens/tarajim.tsx#L34) |
|  | (way) | [كل التراجم](people.md) | [screens/tarajim.tsx:35](../../mobile/src/screens/tarajim.tsx#L35) |
| `TOGETHER` | النسب | [النسب](nasab.md) | [screens/tarajim.tsx:38](../../mobile/src/screens/tarajim.tsx#L38) |
|  | شبكة الصلات | [شبكة الصلات](between.md) | [screens/tarajim.tsx:39](../../mobile/src/screens/tarajim.tsx#L39) |
|  | حياتهم معًا | [حياتهم معًا](life.md) | [screens/tarajim.tsx:40](../../mobile/src/screens/tarajim.tsx#L40) |

## Sheets

None of its own.
