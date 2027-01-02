# The app's feature map

Every screen of the phone app, by the name a person would give it, and the tap that opens it. Each screen's name below
leads to its own page: the ways in, every button and card that opens another screen, and its sheets. Use these names when
talking about the app and with `npm run phone -- open <name>`. This file is written by `npm run feature-map` from
[e2e/featureMap.mjs](../e2e/featureMap.mjs); `e2e/featureMap.test.ts` fails when a route file in `mobile/src/app` is
missing from the map, when a fixed label in the map no longer appears in the app's code, when a screen cannot be
reached from the tab bar, or when this file is out of date.

On the arrows, `←` separates taps made one after another, and a label in ‹› is not fixed text: what a row shows (a
name, a title), something typed into the search, or a gesture. A rounded, dashed box is a screen from another section
that leads in.

A section groups screens by topic under the tab bar button that leads to them. The tab bar shows on every screen
(owner, 2026-11-29), except the few that fill the whole screen on purpose; the table marks those `covered` with the
reason. A quiz in progress and the group room stay in the quizzes stack, where the bar hides itself (`HIDES_BAR` in
`mobile/src/lib/tabGroups.ts`), so a page opened from them opens over them and back returns there. A screen opened from many tabs, such as «صفحة الآية», lives in
`(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)`, so it opens inside the tab the person is in and the way back returns there.
The mushaf also slides the bar away while a person reads.

## القرآن

```mermaid
flowchart TB
  s0["القرآن"]
  s1["المصحف"]
  s2["المصحف عند آية"]
  s3["الآيات"]
  s4["آيات السورة"]
  s5["صفحة الآية"]
  s6["قسم من الآية"]
  s7["متشابهات القرآن"]
  s8["مقارنة السور"]
  s9["قصص الأنبياء"]
  s10["قصة النبي"]
  s11["نص قصة النبي"]
  s12["قسم من قصة النبي"]
  s13["تحفة الأطفال"]
  s14["غريب القرآن"]
  s15["المعجم"]
  s16["مادة المعجم"]
  s17["الكلمة"]
  s18["القَسَم في القرآن"]
  s19["نوع من القَسَم"]
  s20["مصطلحات البلاغة"]
  s21["المصطلح"]
  s22["القراءات"]
  s23["فواتح السور"]
  s24["نوع من فواتح السور"]
  s25["الصلة بين السور"]
  s26["نظم السور"]
  s27["ترتيب السور"]
  bars0{{"شريط التبويب: القرآن"}} --> s0
  s0 -- "المصحف" --> s1
  s5 -- "في المصحف" --> s2
  s5 -- "مسار السورة ← ‹موضوع›" --> s2
  s0 -- "الآيات" --> s3
  s3 -- "‹اسم السورة›" --> s4
  s4 -- "‹الآية›" --> s5
  s1 -- "‹اضغط مطولًا على آية› ← صفحة الآية" --> s5
  s37(["الرئيسية"])
  class s37 elsewhere
  s37 -- "افتح صفحة الآية" --> s5
  s5 -- "‹باب القسم، مثل كلماتها أو إعرابها›" --> s6
  s0 -- "متشابهات القرآن" --> s7
  s5 -- "متشابهاتها" --> s7
  s0 -- "مقارنة السور" --> s8
  s37 -- "آيتان متشابهتان" --> s8
  s0 -- "قصص الأنبياء" --> s9
  s9 -- "‹اسم النبي›" --> s10
  s10 -- "اقرأ القصة" --> s11
  s10 -- "‹القصة في القرآن أو القصة في الأحاديث›" --> s12
  s0 -- "تحفة الأطفال" --> s13
  s0 -- "غريب القرآن" --> s14
  s0 -- "المعجم" --> s15
  s44(["المكتبة"])
  class s44 elsewhere
  s44 -- "مختار الصحاح" --> s15
  s15 -- "‹مادة›" --> s16
  s17 -- "مختار الصحاح ← افتح المادة" --> s16
  s14 -- "‹الكلمة›" --> s17
  s0 -- "القَسَم في القرآن" --> s18
  s18 -- "‹النوع›" --> s19
  s0 -- "مصطلحات البلاغة" --> s20
  s20 -- "‹اسم المصطلح›" --> s21
  s0 -- "القراءات" --> s22
  s0 -- "فواتح السور" --> s23
  s23 -- "‹النوع›" --> s24
  s26 -- "الصلة بين السور" --> s25
  s0 -- "نظم السور" --> s26
  s26 -- "ترتيب السور" --> s27
  classDef elsewhere stroke-dasharray: 4 3
```

## الحديث

```mermaid
flowchart TB
  s28["الحديث"]
  s29["كتاب الحديث"]
  s30["أبواب الكتاب"]
  s31["حديث الصحيح"]
  s32["حديث الأربعين"]
  s33["منظومة البيقوني"]
  s34["مصطلحات الحديث"]
  s35["رواية الصحيح"]
  s36["مشاهدة الحديث"]
  bars28{{"شريط التبويب: الحديث"}} --> s28
  s28 -- "‹اسم الكتاب›" --> s29
  s29 -- "‹كتاب من الصحيح›" --> s30
  s30 -- "‹الحديث›" --> s31
  s38(["البحث"])
  class s38 elsewhere
  s38 -- "‹اكتب من نص الحديث› ← ‹الحديث›" --> s31
  s29 -- "‹الحديث›" --> s32
  s28 -- "منظومة البيقوني" --> s33
  s33 -- "المصطلحات" --> s34
  s33 -- "‹بيت›" --> s34
  s37(["الرئيسية"])
  class s37 elsewhere
  s37 -- "‹بطاقة مصطلح›" --> s34
  s32 -- "المشاهد في صحيح مسلم" --> s35
  s31 -- "شاهد" --> s36
  s35 -- "شاهد" --> s36
  s56(["القصة"])
  class s56 elsewhere
  s56 -- "شاهد" --> s36
  s37 -- "شاهد على الشاشة كاملة" --> s36
  classDef elsewhere stroke-dasharray: 4 3
```

## الرئيسية

```mermaid
flowchart TB
  s37["الرئيسية"]
  s38["البحث"]
  s39["الأدوات"]
  s40["القبلة والأذكار"]
  s41["الذكر"]
  s42["تفاصيل الذكر"]
  s43["مدونتي"]
  s44["المكتبة"]
  s45["الكتاب"]
  s78["الإعدادات"]
  s79["عن نمق"]
  s80["سياسة الخصوصية"]
  s81["المصادر والتراخيص"]
  s82["زمن الفتح"]
  bars37{{"شريط التبويب: الرئيسية"}} --> s37
  s37 -- "البحث" --> s38
  s37 -- "الأدوات" --> s39
  s39 -- "القبلة والصلاة" --> s40
  s39 -- "الأذكار" --> s40
  s28(["الحديث"])
  class s28 elsewhere
  s28 -- "الأذكار" --> s40
  s40 -- "‹الذكر›" --> s41
  s37 -- "افتح الذكر في الأذكار" --> s41
  s41 -- "افتح تفاصيل الذكر" --> s42
  s39 -- "مدونتي" --> s43
  s39 -- "المكتبة" --> s44
  s44 -- "‹اسم الكتاب›" --> s45
  s37 -- "افتح تفسير السعدي" --> s45
  s37 -- "الإعدادات" --> s78
  s78 -- "عن نمق" --> s79
  s78 -- "سياسة الخصوصية" --> s80
  s78 -- "المصادر والتراخيص" --> s81
  s78 -- "زمن الفتح" --> s82
  classDef elsewhere stroke-dasharray: 4 3
```

## التراجم

```mermaid
flowchart TB
  s46["التراجم"]
  s47["كل التراجم"]
  s48["الترجمة"]
  s49["ألقابه"]
  s50["قسم من الترجمة"]
  s51["آيات في الشخص"]
  s52["المناقب"]
  s53["الصلات"]
  s54["قصص السيرة"]
  s55["باب من قصص السيرة"]
  s56["القصة"]
  s57["الغزوة"]
  s58["قسم من الغزوة"]
  s59["رواية من الغزوة"]
  s60["صفحة الموضع"]
  s61["الغزوات والمعارك"]
  s62["الخريطة"]
  s63["النسب"]
  s64["العلاقات"]
  s65["حياتهم معًا"]
  bars46{{"شريط التبويب: التراجم"}} --> s46
  s46 -- "كل التراجم" --> s47
  s46 -- "‹اسم المجموعة›" --> s47
  s47 -- "‹اسم الشخص›" --> s48
  s46 -- "‹اكتب الاسم في البحث› ← ‹اسم الشخص›" --> s48
  s31(["حديث الصحيح"])
  class s31 elsewhere
  s31 -- "‹اسم الشخص›" --> s48
  s16(["مادة المعجم"])
  class s16 elsewhere
  s16 -- "‹اسم الشخص›" --> s48
  s48 -- "ألقابه" --> s49
  s48 -- "‹أحد ألقابه›" --> s49
  s48 -- "‹باب القسم، مثل حياته أو أماكنه›" --> s50
  s48 -- "آيات فيه" --> s51
  s48 -- "مناقبه" --> s52
  s48 -- "صلاته ← افتح صلاته" --> s53
  s46 -- "قصص السيرة" --> s54
  s54 -- "‹اسم الباب›" --> s55
  s55 -- "‹اسم القصة›" --> s56
  s61 -- "‹اسم الغزوة›" --> s57
  s57 -- "‹باب القسم، مثل خريطتها أو الأعداد›" --> s58
  s37(["الرئيسية"])
  class s37 elsewhere
  s37 -- "‹بطاقة من غزوة بدر›" --> s59
  s58 -- "صفحة الموضع" --> s60
  s46 -- "الغزوات والمعارك" --> s61
  s46 -- "الخريطة" --> s62
  s58 -- "‹خريطة سنة الغزوة›" --> s62
  s60 -- "‹الخريطة أعلى الصفحة›" --> s62
  s48 -- "أماكنه ← افتح الخريطة الكاملة" --> s62
  s46 -- "النسب" --> s63
  s48 -- "نسبه" --> s63
  s46 -- "العلاقات" --> s64
  s46 -- "حياتهم معًا" --> s65
  s48 -- "حياته ← افتح حياته" --> s65
  classDef elsewhere stroke-dasharray: 4 3
```

## المشاهد

```mermaid
flowchart TB
  s66["المشاهد"]
  s67["المشهد"]
  s68["لعبة الأطفال"]
  bars66{{"شريط التبويب: المشاهد"}} --> s66
  s66 -- "‹غلاف المشهد›" --> s67
  s5(["صفحة الآية"])
  class s5 elsewhere
  s5 -- "‹غلاف المشهد›" --> s67
  s31(["حديث الصحيح"])
  class s31 elsewhere
  s31 -- "‹غلاف المشهد›" --> s67
  s10(["قصة النبي"])
  class s10 elsewhere
  s10 -- "شاهد القصة" --> s67
  s10 -- "‹مشهد من القصة›" --> s67
  s66 -- "‹غلاف اللعبة›" --> s68
  classDef elsewhere stroke-dasharray: 4 3
```

## الاختبارات

```mermaid
flowchart TB
  s69["الاختبارات"]
  s70["العلم"]
  s71["عادت إليك"]
  s72["سؤال من البحث"]
  s73["جواب السؤال"]
  s74["اختبار فردي"]
  s75["الاختبار"]
  s76["اختبار جماعي"]
  s77["غرفة الاختبار الجماعي"]
  s37(["الرئيسية"])
  class s37 elsewhere
  s37 -- "الاختبارات" --> s69
  s69 -- "‹اسم العلم›" --> s70
  s69 -- "عادت إليك" --> s71
  s69 -- "ابحث في الاختبارات ← ‹سؤال›" --> s72
  s37 -- "‹سؤال أجبته› ← افتح الجواب كاملًا" --> s73
  s69 -- "اختبار فردي" --> s74
  s74 -- "ابدأ الاختبار" --> s75
  s69 -- "اختبار جماعي" --> s76
  s76 -- "ابدأ" --> s77
  s76 -- "انضم" --> s77
  classDef elsewhere stroke-dasharray: 4 3
```

## خارج الشريط

```mermaid
flowchart TB
  s83["صفحة غير موجودة"]
  s84["مقاسات الأشجار"]
  classDef elsewhere stroke-dasharray: 4 3
```

## Every screen

| Screen | Opens with | Tab bar | Reached from | File |
| --- | --- | --- | --- | --- |
| [القرآن](feature-map/quran.md) | `/quran` | shown | شريط التبويب: القرآن | `mobile/src/app/(tabs)/(quran)/quran.tsx` |
| [المصحف](feature-map/read.md) | `/read` | shown | القرآن ← المصحف | `mobile/src/app/(tabs)/(read)/read.tsx` |
| [المصحف عند آية](feature-map/mushaf.md) | `/mushaf?at=2:255` | shown | صفحة الآية ← في المصحف<br>صفحة الآية ← مسار السورة ← ‹موضوع› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/mushaf.tsx` |
| [الآيات](feature-map/ayat.md) | `/ayat` | shown | القرآن ← الآيات | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ayat.tsx` |
| [آيات السورة](feature-map/ayat-surah.md) | `/ayat-surah?surah=2` | shown | الآيات ← ‹اسم السورة› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ayat-surah.tsx` |
| [صفحة الآية](feature-map/ayah.md) | `/ayah?key=1:1` | shown | آيات السورة ← ‹الآية›<br>المصحف ← ‹اضغط مطولًا على آية› ← صفحة الآية<br>الرئيسية ← افتح صفحة الآية | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ayah.tsx` |
| [قسم من الآية](feature-map/ayah-part.md) | `/ayah-part?key=1:2&part=irab` | shown | صفحة الآية ← ‹باب القسم، مثل كلماتها أو إعرابها› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ayah-part.tsx` |
| [متشابهات القرآن](feature-map/branches.md) | `/branches` | shown | القرآن ← متشابهات القرآن<br>صفحة الآية ← متشابهاتها | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/branches.tsx` |
| [مقارنة السور](feature-map/compare.md) | `/compare` | shown | القرآن ← مقارنة السور<br>الرئيسية ← آيتان متشابهتان | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/compare.tsx` |
| [قصص الأنبياء](feature-map/prophets.md) | `/prophets` | shown | القرآن ← قصص الأنبياء | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophets.tsx` |
| [قصة النبي](feature-map/prophets-slug.md) | `/prophets/nuh` | shown | قصص الأنبياء ← ‹اسم النبي› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophets/[slug].tsx` |
| [نص قصة النبي](feature-map/prophet-text.md) | `/prophet-text?slug=nuh` | shown | قصة النبي ← اقرأ القصة | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophet-text.tsx` |
| [قسم من قصة النبي](feature-map/prophet-part.md) | `/prophet-part?slug=nuh&part=surahs` | shown | قصة النبي ← ‹القصة في القرآن أو القصة في الأحاديث› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophet-part.tsx` |
| [تحفة الأطفال](feature-map/tuhfa.md) | `/tuhfa` | shown | القرآن ← تحفة الأطفال | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/tuhfa.tsx` |
| [غريب القرآن](feature-map/words.md) | `/words` | shown | القرآن ← غريب القرآن | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/words.tsx` |
| [المعجم](feature-map/lexicon.md) | `/lexicon` | shown | القرآن ← المعجم<br>المكتبة ← مختار الصحاح | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/lexicon.tsx` |
| [مادة المعجم](feature-map/lexicon-entry.md) | `/lexicon-entry?at=2780` | shown | المعجم ← ‹مادة›<br>الكلمة ← مختار الصحاح ← افتح المادة | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/lexicon-entry.tsx` |
| [الكلمة](feature-map/word.md) | `/word?ids=814` | shown | غريب القرآن ← ‹الكلمة› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/word.tsx` |
| [القَسَم في القرآن](feature-map/oaths.md) | `/oaths` | shown | القرآن ← القَسَم في القرآن | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/oaths.tsx` |
| [نوع من القَسَم](feature-map/oath-part.md) | `/oath-part?part=jaza` | shown | القَسَم في القرآن ← ‹النوع› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/oath-part.tsx` |
| [مصطلحات البلاغة](feature-map/terms.md) | `/terms` | shown | القرآن ← مصطلحات البلاغة | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/terms.tsx` |
| [المصطلح](feature-map/term.md) | `/term?name=الجناس` | shown | مصطلحات البلاغة ← ‹اسم المصطلح› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/term.tsx` |
| [القراءات](feature-map/qiraat.md) | `/qiraat` | shown | القرآن ← القراءات | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/qiraat.tsx` |
| [فواتح السور](feature-map/openings.md) | `/openings` | shown | القرآن ← فواتح السور | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/openings.tsx` |
| [نوع من فواتح السور](feature-map/opening-kind.md) | `/opening-kind?kind=condition` | shown | فواتح السور ← ‹النوع› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/opening-kind.tsx` |
| [الصلة بين السور](feature-map/order.md) | `/order` | shown | نظم السور ← الصلة بين السور | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/order.tsx` |
| [نظم السور](feature-map/nazm.md) | `/nazm` | shown | القرآن ← نظم السور | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/nazm.tsx` |
| [ترتيب السور](feature-map/order-views.md) | `/order-views` | shown | نظم السور ← ترتيب السور | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/order-views.tsx` |
| [الحديث](feature-map/hadith.md) | `/hadith` | shown | شريط التبويب: الحديث | `mobile/src/app/(tabs)/(hadith)/hadith.tsx` |
| [كتاب الحديث](feature-map/hadith-book.md) | `/hadith-book?book=bukhari` | shown | الحديث ← ‹اسم الكتاب› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-book.tsx` |
| [أبواب الكتاب](feature-map/hadith-kitab.md) | `/hadith-kitab?book=bukhari&kitab=2` | shown | كتاب الحديث ← ‹كتاب من الصحيح› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-kitab.tsx` |
| [حديث الصحيح](feature-map/hadith-sahih.md) | `/hadith-sahih?book=bukhari&n=1` | shown | أبواب الكتاب ← ‹الحديث›<br>البحث ← ‹اكتب من نص الحديث› ← ‹الحديث› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-sahih.tsx` |
| [حديث الأربعين](feature-map/hadith-forty.md) | `/hadith-forty?n=1` | shown | كتاب الحديث ← ‹الحديث› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-forty.tsx` |
| [منظومة البيقوني](feature-map/bayquniyya.md) | `/bayquniyya` | shown | الحديث ← منظومة البيقوني | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/bayquniyya.tsx` |
| [مصطلحات الحديث](feature-map/hadith-terms.md) | `/hadith-terms` | shown | منظومة البيقوني ← المصطلحات<br>منظومة البيقوني ← ‹بيت›<br>الرئيسية ← ‹بطاقة مصطلح› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-terms.tsx` |
| [رواية الصحيح](feature-map/hadith-unit.md) | `/hadith-unit?unit=muslim-jibril` | shown | حديث الأربعين ← المشاهد في صحيح مسلم | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-unit.tsx` |
| [مشاهدة الحديث](feature-map/watch.md) | `/watch?story=islam-of-dimad&report=0` | covered: the hadith plays on the whole screen | حديث الصحيح ← شاهد<br>رواية الصحيح ← شاهد<br>القصة ← شاهد<br>الرئيسية ← شاهد على الشاشة كاملة | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/watch.tsx` |
| [الرئيسية](feature-map/home.md) | `/` | shown | شريط التبويب: الرئيسية | `mobile/src/app/(tabs)/(home)/index.tsx` |
| [البحث](feature-map/search.md) | `/search` | shown | الرئيسية ← البحث | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/search.tsx` |
| [الأدوات](feature-map/tools.md) | `/tools` | shown | الرئيسية ← الأدوات | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/tools.tsx` |
| [القبلة والأذكار](feature-map/utilities.md) | `/utilities` | shown | الأدوات ← القبلة والصلاة<br>الأدوات ← الأذكار<br>الحديث ← الأذكار | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/utilities.tsx` |
| [الذكر](feature-map/dhikr.md) | `/dhikr?occasion=waking&id=waking-life` | shown | القبلة والأذكار ← ‹الذكر›<br>الرئيسية ← افتح الذكر في الأذكار | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/dhikr.tsx` |
| [تفاصيل الذكر](feature-map/dhikr-details.md) | `/dhikr-details?occasion=sleep&id=sleep-side` | shown | الذكر ← افتح تفاصيل الذكر | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/dhikr-details.tsx` |
| [مدونتي](feature-map/library.md) | `/library` | shown | الأدوات ← مدونتي | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/library.tsx` |
| [المكتبة](feature-map/books.md) | `/books` | shown | الأدوات ← المكتبة | `mobile/src/app/(tabs)/(library)/books.tsx` |
| [الكتاب](feature-map/book.md) | `/book?id=sadi` | shown | المكتبة ← ‹اسم الكتاب›<br>الرئيسية ← افتح تفسير السعدي | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/book.tsx` |
| [التراجم](feature-map/tarajim.md) | `/tarajim` | shown | شريط التبويب: التراجم | `mobile/src/app/(tabs)/(tarajim)/tarajim.tsx` |
| [كل التراجم](feature-map/people.md) | `/people` | shown | التراجم ← كل التراجم<br>التراجم ← ‹اسم المجموعة› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/people.tsx` |
| [الترجمة](feature-map/person.md) | `/person?slug=abu-bakr-as-siddiq` | shown | كل التراجم ← ‹اسم الشخص›<br>التراجم ← ‹اكتب الاسم في البحث› ← ‹اسم الشخص›<br>حديث الصحيح ← ‹اسم الشخص›<br>مادة المعجم ← ‹اسم الشخص› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person.tsx` |
| [ألقابه](feature-map/person-titles.md) | `/person-titles?slug=abu-ubaydah-ibn-al-jarrah` | shown | الترجمة ← ألقابه<br>الترجمة ← ‹أحد ألقابه› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person-titles.tsx` |
| [قسم من الترجمة](feature-map/person-part.md) | `/person-part?slug=abu-bakr-as-siddiq&part=life` | shown | الترجمة ← ‹باب القسم، مثل حياته أو أماكنه› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person-part.tsx` |
| [آيات في الشخص](feature-map/person-ayat.md) | `/person-ayat?slug=abu-bakr-as-siddiq` | shown | الترجمة ← آيات فيه | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person-ayat.tsx` |
| [المناقب](feature-map/virtues.md) | `/virtues?slug=abu-bakr-as-siddiq` | shown | الترجمة ← مناقبه | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/virtues.tsx` |
| [الصلات](feature-map/ties.md) | `/ties?slug=abu-bakr-as-siddiq` | shown | الترجمة ← صلاته ← افتح صلاته | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ties.tsx` |
| [قصص السيرة](feature-map/stories.md) | `/stories` | shown | التراجم ← قصص السيرة | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/stories.tsx` |
| [باب من قصص السيرة](feature-map/story-chapter.md) | `/story-chapter?name=%D8%BA%D8%B2%D9%88%D8%A9%20%D8%A8%D8%AF%D8%B1` | shown | قصص السيرة ← ‹اسم الباب› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/story-chapter.tsx` |
| [القصة](feature-map/story.md) | `/story?slug=islam-of-dimad` | shown | باب من قصص السيرة ← ‹اسم القصة› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/story.tsx` |
| [الغزوة](feature-map/battle.md) | `/battle?slug=badr` | shown | الغزوات والمعارك ← ‹اسم الغزوة› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/battle.tsx` |
| [قسم من الغزوة](feature-map/battle-part.md) | `/battle-part?slug=badr&part=people` | shown | الغزوة ← ‹باب القسم، مثل خريطتها أو الأعداد› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/battle-part.tsx` |
| [رواية من الغزوة](feature-map/battle-report.md) | `/battle-report?slug=badr&n=3` | shown | الرئيسية ← ‹بطاقة من غزوة بدر› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/battle-report.tsx` |
| [صفحة الموضع](feature-map/place.md) | `/place?name=بدر` | shown | قسم من الغزوة ← صفحة الموضع | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/place.tsx` |
| [الغزوات والمعارك](feature-map/battles.md) | `/battles` | shown | التراجم ← الغزوات والمعارك | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/battles.tsx` |
| [الخريطة](feature-map/atlas.md) | `/atlas` | shown | التراجم ← الخريطة<br>قسم من الغزوة ← ‹خريطة سنة الغزوة›<br>صفحة الموضع ← ‹الخريطة أعلى الصفحة›<br>الترجمة ← أماكنه ← افتح الخريطة الكاملة | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/atlas.tsx` |
| [النسب](feature-map/nasab.md) | `/nasab` | shown | التراجم ← النسب<br>الترجمة ← نسبه | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/nasab.tsx` |
| [العلاقات](feature-map/between.md) | `/between` | shown | التراجم ← العلاقات | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/between.tsx` |
| [حياتهم معًا](feature-map/life.md) | `/life` | shown | التراجم ← حياتهم معًا<br>الترجمة ← حياته ← افتح حياته | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/life.tsx` |
| [المشاهد](feature-map/scenes.md) | `/scenes` | shown | شريط التبويب: المشاهد | `mobile/src/app/(tabs)/(scenes)/scenes.tsx` |
| [المشهد](feature-map/scene.md) | `/scene?id=rahman` | covered: a scene fills the screen | المشاهد ← ‹غلاف المشهد›<br>صفحة الآية ← ‹غلاف المشهد›<br>حديث الصحيح ← ‹غلاف المشهد›<br>قصة النبي ← شاهد القصة<br>قصة النبي ← ‹مشهد من القصة› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/scene.tsx` |
| [لعبة الأطفال](feature-map/play.md) | `/play?game=hear` | covered: a child plays it on the whole screen | المشاهد ← ‹غلاف اللعبة› | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/play.tsx` |
| [الاختبارات](feature-map/quizzes.md) | `/quizzes` | shown | الرئيسية ← الاختبارات | `mobile/src/app/(tabs)/(quizzes)/quizzes.tsx` |
| [العلم](feature-map/quiz-science.md) | `/quiz/science?id=history` | shown | الاختبارات ← ‹اسم العلم› | `mobile/src/app/(tabs)/(quizzes)/quiz/science.tsx` |
| [عادت إليك](feature-map/quiz-missed.md) | `/quiz/missed` | shown | الاختبارات ← عادت إليك | `mobile/src/app/(tabs)/(quizzes)/quiz/missed.tsx` |
| [سؤال من البحث](feature-map/quiz-found.md) | `/quiz/found?kind=TARAJIM_KUNYA&at=0` | shown | الاختبارات ← ابحث في الاختبارات ← ‹سؤال› | `mobile/src/app/(tabs)/(quizzes)/quiz/found.tsx` |
| [جواب السؤال](feature-map/quiz-answer.md) | `/quiz-answer` | shown | الرئيسية ← ‹سؤال أجبته› ← افتح الجواب كاملًا | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/quiz-answer.tsx` |
| [اختبار فردي](feature-map/quiz-solo.md) | `/quiz/solo` | shown | الاختبارات ← اختبار فردي | `mobile/src/app/(tabs)/(quizzes)/quiz/solo.tsx` |
| [الاختبار](feature-map/quiz-play.md) | `/quiz/play` | covered: a quiz in progress is left only on purpose | اختبار فردي ← ابدأ الاختبار | `mobile/src/app/(tabs)/(quizzes)/quiz/play.tsx` |
| [اختبار جماعي](feature-map/quiz-party.md) | `/quiz/party` | shown | الاختبارات ← اختبار جماعي | `mobile/src/app/(tabs)/(quizzes)/quiz/party/index.tsx` |
| [غرفة الاختبار الجماعي](feature-map/quiz-party-code.md) | `/quiz/party/000000` | covered: a group room in progress is left only on purpose | اختبار جماعي ← ابدأ<br>اختبار جماعي ← انضم | `mobile/src/app/(tabs)/(quizzes)/quiz/party/[code].tsx` |
| [الإعدادات](feature-map/settings.md) | `/settings` | shown | الرئيسية ← الإعدادات | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/settings.tsx` |
| [عن نمق](feature-map/about.md) | `/about` | shown | الإعدادات ← عن نمق | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/about.tsx` |
| [سياسة الخصوصية](feature-map/privacy.md) | `/privacy` | shown | الإعدادات ← سياسة الخصوصية | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/privacy.tsx` |
| [المصادر والتراخيص](feature-map/attributions.md) | `/attributions` | shown | الإعدادات ← المصادر والتراخيص | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/attributions.tsx` |
| [زمن الفتح](feature-map/startup.md) | `/startup` | shown | الإعدادات ← زمن الفتح | `mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/startup.tsx` |
| [صفحة غير موجودة](feature-map/+not-found.md) | `/+not-found` | covered: an address the app does not know, with only a way home | لا يُفتح من التطبيق (an old or mistyped link opens it) | `mobile/src/app/+not-found.tsx` |
| [مقاسات الأشجار](feature-map/tree-sizes.md) | `/tree-sizes` | covered: a tool for measuring the trees, not a page of the app | لا يُفتح من التطبيق (npm run tree-sizes opens it to measure every tree) | `mobile/src/app/tree-sizes.tsx` |

## On almost every screen

What the bars and menus that nearly every screen draws can open. Each screen's page leaves these out.

| Part | Label | Opens | Code |
| --- | --- | --- | --- |
| `AppShell` |  | [القبلة والأذكار](feature-map/utilities.md) | [components/AppShell.tsx:31](../mobile/src/components/AppShell.tsx#L31) |
| `AyahMenu` | (onPress) | [صفحة الآية](feature-map/ayah.md) | [components/AyahMenu.tsx:86](../mobile/src/components/AyahMenu.tsx#L86) |
| `AyahMenuHost` | (onMushaf) | [المصحف عند آية](feature-map/mushaf.md) | [components/AyahMenuHost.tsx:52](../mobile/src/components/AyahMenuHost.tsx#L52) |
| `AyahMenuHost` | (onRecite) | [المصحف](feature-map/read.md) | [components/AyahMenuHost.tsx:52](../mobile/src/components/AyahMenuHost.tsx#L52) |
| `AyahMenuHost` | ‹›:‹› | [المصحف عند آية](feature-map/mushaf.md) | [components/AyahMenuHost.tsx:54](../mobile/src/components/AyahMenuHost.tsx#L54) |
| `AyahMenuHost` | (onJump) | [المصحف عند آية](feature-map/mushaf.md) | [components/AyahMenuHost.tsx:55](../mobile/src/components/AyahMenuHost.tsx#L55) |
| `PreviewBody` | (onPress) | [متشابهات القرآن](feature-map/branches.md) | [components/AyahPreviewSheet.tsx:58](../mobile/src/components/AyahPreviewSheet.tsx#L58) |
| `PreviewBody` | (onPress) | [مقارنة السور](feature-map/compare.md) | [components/AyahPreviewSheet.tsx:58](../mobile/src/components/AyahPreviewSheet.tsx#L58) |
| `TafsirPassage` | (onPress) | [الكتاب](feature-map/book.md) | [components/AyahPreviewSheet.tsx:93](../mobile/src/components/AyahPreviewSheet.tsx#L93) |
| `Itqan` | افتح ‹› ‹› في المصحف | [المصحف عند آية](feature-map/mushaf.md) | [components/BalaghaSheet.tsx:100](../mobile/src/components/BalaghaSheet.tsx#L100) |
| `TermLink` | ‹› في مصطلحات البلاغة | [المصطلح](feature-map/term.md) | [components/BalaghaSheet.tsx:157](../mobile/src/components/BalaghaSheet.tsx#L157) |
| `CompareCard` | افتح في متشابهات القرآن | [متشابهات القرآن](feature-map/branches.md) | [components/CompareCard.tsx:310](../mobile/src/components/CompareCard.tsx#L310) |
| `ErrorBoundary` | الرئيسية | [الرئيسية](feature-map/home.md) | [components/CrashScreen.tsx:26](../mobile/src/components/CrashScreen.tsx#L26) |
| `BookAnswers` | اقرأ كلام ‹› كاملًا في ‹› | [الكتاب](feature-map/book.md) | [components/MutashabihFace.tsx:50](../mobile/src/components/MutashabihFace.tsx#L50) |
| `PairPost` | (compare) | [مقارنة السور](feature-map/compare.md) | [components/PairPost.tsx:22](../mobile/src/components/PairPost.tsx#L22) |
| `PathAyat` | قارن ‹› | [مقارنة السور](feature-map/compare.md) | [components/PathAyat.tsx:75](../mobile/src/components/PathAyat.tsx#L75) |
| `PathAyat` | (onPick) | [مقارنة السور](feature-map/compare.md) | [components/PathAyat.tsx:80](../mobile/src/components/PathAyat.tsx#L80) |
| `TreePager` | (openCompare) | [مقارنة السور](feature-map/compare.md) | [components/TreePager.tsx:182](../mobile/src/components/TreePager.tsx#L182) |
| `TreePost` | (open) | [متشابهات القرآن](feature-map/branches.md) | [components/TreePost.tsx:30](../mobile/src/components/TreePost.tsx#L30) |
| `WordView` | (open) | [المصحف عند آية](feature-map/mushaf.md) | [components/WordSheet.tsx:109](../mobile/src/components/WordSheet.tsx#L109) |
| `WordView` | (openEntry) | [مادة المعجم](feature-map/lexicon-entry.md) | [components/WordSheet.tsx:110](../mobile/src/components/WordSheet.tsx#L110) |
| `OpenInBook` | اقرأ في الكتاب | [الكتاب](feature-map/book.md) | [ui/OpenInBook.tsx:12](../mobile/src/ui/OpenInBook.tsx#L12) |
| `PlaceLinks` | (way) | [حديث الأربعين](feature-map/hadith-forty.md) | [ui/PlaceLinks.tsx:35](../mobile/src/ui/PlaceLinks.tsx#L35) |
| `PlaceLinks` | (way) | [حديث الصحيح](feature-map/hadith-sahih.md) | [ui/PlaceLinks.tsx:35](../mobile/src/ui/PlaceLinks.tsx#L35) |
| `PlaceLinks` | (way) | [الكتاب](feature-map/book.md) | [ui/PlaceLinks.tsx:35](../mobile/src/ui/PlaceLinks.tsx#L35) |
| `PlaceLinks` | (way) | [مادة المعجم](feature-map/lexicon-entry.md) | [ui/PlaceLinks.tsx:35](../mobile/src/ui/PlaceLinks.tsx#L35) |
| `PlaceLinks` | (open) | [الكتاب](feature-map/book.md) | [ui/PlaceLinks.tsx:41](../mobile/src/ui/PlaceLinks.tsx#L41) |
| `TopBar` | الصفحة الرئيسية | [الرئيسية](feature-map/home.md) | [ui/TopBar.tsx:65](../mobile/src/ui/TopBar.tsx#L65) |
| `TopBar` | أدوات القرآن | [القرآن](feature-map/quran.md) | [ui/TopBar.tsx:71](../mobile/src/ui/TopBar.tsx#L71) |
| `TopBar` | المكتبة | [المكتبة](feature-map/books.md) | [ui/TopBar.tsx:72](../mobile/src/ui/TopBar.tsx#L72) |
| `AppShell` |  | sheet `ShareSheet` | [components/AppShell.tsx:55](../mobile/src/components/AppShell.tsx#L55) |
| `AyahMenu` |  | sheet `AyahSheet` | [components/AyahMenu.tsx:110](../mobile/src/components/AyahMenu.tsx#L110) |
| `PartChoice` |  | sheet `FloatingMenu` | [components/AyahMenu.tsx:120](../mobile/src/components/AyahMenu.tsx#L120) |
| `AyahMenuHost` |  | sheet `AyahMenu` | [components/AyahMenuHost.tsx:50](../mobile/src/components/AyahMenuHost.tsx#L50) |
| `AyahMenuHost` |  | sheet `IndexSheet` | [components/AyahMenuHost.tsx:55](../mobile/src/components/AyahMenuHost.tsx#L55) |
| `AyahMenuHost` |  | sheet `NoteSheet` | [components/AyahMenuHost.tsx:56](../mobile/src/components/AyahMenuHost.tsx#L56) |
| `CompareCard` |  | sheet `VideoSheet` | [components/CompareCard.tsx:316](../mobile/src/components/CompareCard.tsx#L316) |
| `ListenHost` |  | sheet `ListenSheet` | [components/ListenHost.tsx:25](../mobile/src/components/ListenHost.tsx#L25) |
| `ListenSheet` |  | sheet `AskSheet` | [components/ListenSheet.tsx:203](../mobile/src/components/ListenSheet.tsx#L203) |
| `MarkLegend` |  | sheet `HelpSheet` | [components/MarkLegend.tsx:17](../mobile/src/components/MarkLegend.tsx#L17) |
| `PathAyat` |  | sheet `CompareTargetsSheet` | [components/PathAyat.tsx:80](../mobile/src/components/PathAyat.tsx#L80) |
| `TreePager` |  | sheet `VideoSheet` | [components/TreePager.tsx:336](../mobile/src/components/TreePager.tsx#L336) |
| `TreePager` |  | sheet `CompareTargetsSheet` | [components/TreePager.tsx:337](../mobile/src/components/TreePager.tsx#L337) |
| `CardWithRow` |  | sheet `MoreMenu` | [ui/Card.tsx:67](../mobile/src/ui/Card.tsx#L67) |
| `useAsk` |  | sheet `AskSheet` | [ui/ModalBar.tsx:20](../mobile/src/ui/ModalBar.tsx#L20) |
| `MoreMenu` |  | sheet `FloatingMenu` | [ui/MoreMenu.tsx:21](../mobile/src/ui/MoreMenu.tsx#L21) |

## Rules

The owner agreed these on 2026-11-28. `e2e/featureRules.test.ts` checks them against the links found in the code
(`e2e/featureRules.mjs`). What breaks a rule today is listed in `e2e/featureRules.baseline.json`, which may only
shrink: a new break fails the test, and a fixed one must leave the list. A page of one thing (a person, a battle, a
story, a Sahih hadith, an ayah, a prophet's story) opens only through its helper in `mobile/src/lib/ways.ts`, so the
same thing opens the same way from every place.

### The ayah menu offers «صفحة الآية» wherever it shows

Holds everywhere today.

### A page's search stays on the page (only home opens the search page)

Holds everywhere today.

### A button named after a screen opens that screen

Holds everywhere today.

### Pages of single things link both ways

Holds everywhere today.

### A screen in another tab opens through goTo, so the tab's first page sits under it

Holds everywhere today.

### A page in every tab opens in the tab you are in (goTo or openInTab, never a bare router call)

Holds everywhere today.

### A page of one thing opens through its one helper in lib/ways.ts (openPerson, openBattle, openStory, openSahih, openAyahPage, openProphetStory)

Holds everywhere today.

Two rules only the running app can show. `e2e/app/featureCrawl.spec.ts` (part of `npm run test:ui`) opens every
screen above with its sample, on a fixed day, scrolls it, finds each text that is a whole name of a person, a battle or
a sira story (`e2e/featureCrawl.mjs`), and taps it, or the control in its card that names it (a card's
«افتح ترجمة …»). Breaks known today are in `e2e/featureCrawl.baseline.json`, which only shrinks.

- A person's name opens their page wherever it shows. One exception: the hero's name at the top of a scene's poster
  («سلمان الفارسي» on «إسلام سلمان وعتقه») is the card's title, and a tap on it opens that same scene.
- A battle or a story opens its own page, never a sheet or a page built for the place. Two
  exceptions: on «قصص السيرة» a card named after one of al-Bukhari's chapters («غزوة بدر») opens that same chapter, whose
  page leads to the battle, and a card with a scene's own title («بئر الحديبية») opens that scene.

Out of both: a choice in a question (picking it answers), a name picked into a field (the chip with «إزالة»), a name
inside a line of text (a book's words, where a marked name stays part of the text), a button whose label only mentions
a name («ارسم نسب …»), and the drawings that pick a person on a tap and open the page from «ترجمته» (`PICKS`:
الصلات, العلاقات). Sheets and the home feed on other days are not walked by the test; `npm run feature-crawl`
walks the same screens from `mobile/dist-phone` (built by `npm run phone -- start`), and `DAYS=14 npm run
feature-crawl -- الرئيسية` walks the feed on fourteen days.

## How the links are found

`e2e/featureLinks.mjs` reads every file in `mobile/src` and finds each place that opens a screen: a router call,
`goTo`, `openInTab`, or a function that ends in one (`openSahih`, `openAyahPage`, …), and each sheet a screen draws (a component
whose name ends in `Sheet`). It gives each the label on the button around it, when the label is written there. Then it
follows what each route file uses, function by function, to tell which screens show it. A link drawn by a piece that
20 screens or more use goes under "On almost every screen". A route that depends on what the card holds
(`openIntent`) is listed once for each route it can take, and each route keeps how its own call opens it: `goTo`
(pushed in the open tab, or a switch to a hub), `inTab` (`openInTab`), `push`, `navigate`, `replace` or `dismissTo`. A screen whose ayat open the ayah menu on a long press
(`AyahMenuPress`) counts as opening «صفحة الآية». `docs/feature-map/links.json` holds every link for agents to
search.

## Adding a screen

Add the route file, then an entry in `SCREENS` in `e2e/featureMap.mjs`, and run `npm run feature-map`:

- `file`: the route file under `mobile/src/app`, without `.tsx`.
- `name`: what a person would call the screen. It must be unique.
- `section`: the tab bar button whose topic it belongs to, or «خارج الشريط».
- `tabBar`: only on the screen a tab bar button opens, the button's label.
- `from`: each way in, as the screen a person is on, then the labels tapped there in order. A label in ‹› is what a
  row shows, a typed search or a gesture; every other label must appear in the app's code.
- `sample`: for a screen that needs params, a query (`?slug=badr`) or a path (`/musa`) that gives it something to show. The party room's `/000000` is no real room, so it opens on the room's empty state.
- `covers`: only for a screen outside `(tabs)` or in `HIDES_BAR`, why it covers the tab bar.
- `unlinked`: why nothing in the app opens the screen, for a tool such as `tree-sizes`.
