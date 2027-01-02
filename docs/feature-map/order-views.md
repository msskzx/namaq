# ترتيب السور

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/order-views.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["ترتيب السور"]
  style me stroke-width:3px
  in0(["نظم السور"]) --> me
  me -- "…" --> out0["حديث الصحيح"]
  me -- "اقرأ الباب كله في الإتقان" --> out1["الكتاب"]
```

## Ways in

- [نظم السور](nazm.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `JibrilReview` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/OrderSayings.tsx:48](../../mobile/src/components/OrderSayings.tsx#L48) |
| `OrderViewsScreen` | اقرأ الباب كله في الإتقان | [الكتاب](book.md) | [screens/orderViews.tsx:47](../../mobile/src/screens/orderViews.tsx#L47) |

## Sheets

None of its own.
