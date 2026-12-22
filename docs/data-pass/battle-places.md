# Battle places for the data pass

Data plan step 5 dropped the free «الموقع» text from the battle files (owner, 2026-12-12). A battle's place is now its
place record, tied by a cited sentence (`place: { value, claims }`, docs/data-pipelines.md).

## Sourced place text with no place record (owner card, 2026-12-19: hidden until they have one)

Each needs a place record in `data/entities/places` (the book's words, GeoNames pin) and the claim moved onto the
battle's `place`.

| Battle | Old text | Claim |
| --- | --- | --- |
| `ghazwah-bahran` | بحران، معدن بالحجاز من ناحية الفرع | `sira/bahran` |
| `ghazwah-dhi-amar` | نجد | `sira/dhi-amar` |
| `sariyyah-abi-salamah-qatan` | قَطَن | `abu-salamah/sariyyah-qatan` |

## Ties with no sentence yet (owner card, 2026-12-19: shown and listed)

The 20 battle→place ties marked `legacy-unreviewed` and the 18 battles with no place are listed in
`data/unsourced-values.json` (families «catalog battle values», path `place`, and «battle with no place»). Each tie needs
the sentence from a named book that says the battle was fought there.

## Ties whose quote needs a closer look (second review on #1673)

The five sourced ties reuse the old location claims. Their refs are the same as before, but now that they are ties:

- Qaynuqa and Hamra al-Asad lead with the year heading «[ثم دخلت سنة ثلاث من الهجرة:]»; the sentence that ties them
  comes later («وأمر بهم أن يجلوا من المدينة»; «حتى انتهى إلى حمراء الأسد»). The tie should quote that sentence.
- Khaybar's quote «وخيبر: بليدة على ثمانية برد من المدينة» says where Khaybar is (the place record's job), not that the
  battle was there.
- Hamra al-Asad's pin cites GeoNames 109223, the same record as al-Madinah.

## Rosters (step 5 PR 4, skeptic review on #1676)

- `zat-as-salasil` is named «معركة ذات السلاسل» with a legacy year 12 and kind battle, the Iraq battle. Its two sourced
  attendances (Abu Ubaydah's cited entry, and the model's «استعمله النبي ﷺ على جيش ذات السلاسل» for Amr ibn al-As) are
  the Prophet's sariyya of year 8. The app hides the legacy year, so the page reads as the sariyya; the name, kind and
  year need a named source (or a split into two entities).
- `amr-ibn-awf-ibn-mabdhul` joins Badr from al-Bukhari's entry «عمرو بن عوف حليف بني عامر بن لؤي». The record has no
  source of its own; check that it is the same man (the halif of Banu Amir ibn Lu'ayy) or add the right record.
- «الشهداء» names whom the book says was killed there, in its own word (`KILLED_IN`, 2026-12-22). People whose unit says it but
  who have no `KILLED_IN` yet still stand under «ممن شهدها» (Hashim ibn Utbah and Khuzaymah at Siffin below): enter theirs when
  their entry is read. OPEN QUESTION, waiting for a book: whether a battle's people are listed with its martyrs apart or among
  them (the owner is not the one to decide it, 2026-12-20).
- Suhail ibn Amr left the roster of the conquest of Makkah (2026-12-22): his entry only says «تأخر إسلامه إلى يوم الفتح» (4/194),
  and the Sira's conquest pages (2/150-231) do not name him. Look for him there in the other books.
- al-Zubayr at Banu Qurayzah rests on his son's «عرفت أبي حين يمر إلى بني قريظة، فيقاتلهم» (4/50), told of the day of al-Khandaq.
- al-Bukhari's chapter entries left unmatched: «حارثة بن الربيع» (the entry's own alias «حارثة بن سراقة» matches),
  سعد بن خولة، ظهير بن رافع، عاصم بن ثابت، عتبان بن مالك، مالك بن ربيعة أبو أسيد (split by our comma rule)، مرارة بن
  الربيع، هلال بن أمية: no record, or a record the entry can't be told apart from.

## Disputed attendances shown «على خلاف» (owner 2026-12-20: state both reports, favour neither)

Was: kept off and listed (owner card, 2026-12-19). Now each is on the roster with «على خلاف», and the person's page shows
every report with its own quote. Sa'd ibn Ubadah at Badr joins them (Urwah and al-Bukhari say he was there, Ibn Sa'd that
he was not), and Abu Mas'ud al-Badri at Badr is marked. Uthman and Sa'id ibn Zayd stay off Badr's roster: their only
source for it is al-Bukhari's list, which counts those given a share, against their cited absence. The model marks these `DISPUTED`:

- غزوة بدر: خزيمة بن ثابت
- غزوة بدر: معيقيب بن أبي فاطمة الدوسي
- غزوة بدر: أبو واقد الليثي
- غزوة بدر: رفاعة بن الحارث
- غزوة بدر: عبد الله بن زيد النجاري
- غزوة بدر: عمرو بن عبسة
- غزوة بدر: شداد بن أوس
- غزوة بدر: جابر بن عبد الله
- غزوة أحد: فضالة بن عبيد
- غزوة خيبر: أبو هريرة
- غزوة خيبر: أبو موسى الأشعري
- غزوة مؤتة: أسامة بن زيد
- معركة أجنادين: عكرمة بن أبي جهل
- معركة اليرموك: خالد بن سعيد
- معركة اليرموك: أبان بن سعيد
- معركة اليرموك: عكرمة بن أبي جهل
- معركة صفين: أبو الهيثم بن التيهان

## Siffin and the Camel by side (owner card 2026-12-20: split by side, from each source; no side named → third list)

Each person's side is the person his own quote says he fought beside (`with` on the attendance: «مع علي», «ميمنة
معاوية», «جيش علي», «مع عائشة وطلحة والزبير»); the one named is listed first in his own side. Quotes that put one person on two sides leave him on neither, «على خلاف». People whose quotes name no side
are listed under «ممن شهدها» with no side, waiting for a sentence that says it:

- معركة صفين: عمار بن ياسر، حجر بن عدي، سليمان بن صرد، عبد الله بن جعفر، أبو الهيثم بن التيهان
- معركة صفين: الضحاك بن قيس: «وكان على عسكر دمشق يوم صفين» names the army, not whom he fought beside
- معركة الجمل: مروان بن الحكم، زيد بن صوحان
- Ali is not on the Siffin roster: his battle-file entry is `legacy-unreviewed` and no model sentence places him there.
- The Camel's «من استشهد يومئذ» lists Talhah (4/35) and al-Zubayr, whom Ibn Jurmuz killed after he left (4/60); no quote there says which side.
- OPEN: Wa'il ibn Hujr's side rests on «وَيُقَالُ» (no named sayer). The roster shows him with Ali with no mark of the
  book's hedge; how to carry a report's voice onto a roster chip is open.
- A side's heading names the first person the quote names (Ya'la: «مع عائشة، وطلحة، والزبير» → «مع عائشة»).
- Hashim ibn Utbah's quote says «فَقُتِلَ يَوْمَئِذٍ» at Siffin, and Khuzaymah's «فَاسْتُشْهِدَ مَعَهُ», yet both are under
  «ممن شهدها», not with the martyrs (no `KILLED_IN` yet, above). Ammar ibn Yasir, the first name
  people will look for, is under «ممن شهدها» with no side: his roster quote is «رأيت عمارا يوم صفين».
