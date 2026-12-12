# Data pass work list: the catalog person values

Made on 2026-12-12 from the catalog's person files (data/catalog/people, 610 files) just before they are removed (tag `pre-model` = commit 2e85fa70 keeps them).
Each value is compared with what the app shows from the model (shared/data/tarajim/people.json). "Same" means the model shows the same words or the same tie; "differs" means the model has a value of that kind with other words; "absent" means the model has none; "no page" means the person has no converted entry yet.

| | cited | legacy (no source) |
|---|---|---|
| same | 527 | 213 |
| differs | 80 | 74 |
| absent | 158 | 265 |
| no page | 50 | 330 |
| all | 815 | 882 |

Legacy values had no source and are not listed one by one. The data pass reads the book for them as for any new fact.

## Cited values, differs (80)

| person | kind | catalog value | where | model shows |
|---|---|---|---|---|
| abdullah-ibn-abdullah-ibn-ubayy | fullName | عَبْدُ اللهِ بنُ عَبْدِ اللهِ بنِ أُبَيِّ بنِ مَالِكٍ بنِ الحَارِثِ بنِ عُبَيْدِ بنِ مَالِ… | السير 4/321 | عَبْدُ اللهِ بنُ عَبْدِ اللهِ بنِ أُبَيِّ بنِ مَالِكٍ بنِ الحَارِثِ بنِ عُبَيْدِ بنِ مَالِ… |
| abdullah-ibn-abdullah-ibn-ubayy | virtue | وَكَانَ اسْمُهُ الحُبَابُ، وَبِهِ كَانَ أَبُوْهُ يُكْنَى، فَغَيَّرَهُ النَّبِيُّ -صَلَّى ا… | السير 4/322؛ السير 4/323 | مِنْ سَادَةِ الصَّحَابَةِ وَأَخْيَارِهِم |
| abdullah-ibn-al-harith-ibn-nawfal | virtue | اجْتَمَعَ أَهْلُ البَصْرَةِ عِنْدَ مَوْتِ يَزِيْدَ عَلَى تَأْمِيْرِهِ عَلَيْهِم اصْطَلَحَ … | السير 4/200 | وَكَانَ قَدْ أَتَى بِوَلَدِهِ بَبَّةَ إِلَى رَسُوْلِ اللهِ -صَلَّى اللَّهُ عَلَيْهِ وَسَلَ… |
| abdullah-ibn-jubayr | virtue | أمره رسول الله صلى الله عليه وسلم على الرماة يوم أحد وهم خمسون، وقال: (لا تبرحوا) ، فثبت م… | السير السيرة 1/395؛ السير السيرة 1/422 | وَاسْتَعْمَلَهُ رَسُوْلُ اللهِ -صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ- يَوْمَئِذٍ عَلَى الرُّم… |
| abdullah-ibn-masud | virtue | كان يرعى غنما لعقبة بن أبي معيط فمر به النبي صلى الله عليه وسلم وأبو بكر فحلب لهما من جذعة… | السير السيرة 1/115 | كَانَ مَعْدُوْداً فِي أَذْكِيَاءِ العُلَمَاءِ |
| abdullah-ibn-salam | virtue | قال: لقد علمت يهود أني سيدهم وابن سيدهم، وأعلمهم وابن أعلمهم. | السير السيرة 1/288 | المَشْهُوْدُ لَهُ بِالجَنَّةِ |
| abdullah-ibn-suhail | virtue | وَلَهُ غَزَوَاتٌ وَمَوَاقِفُ وَقِيْلَ: بَلْ هُوَ مِنَ السَّابِقِيْنَ الأَوَّلِيْنَ، وَإِنَ… | السير 4/193 | خَرَجَ مَعَ أَبِيْهِ إِلَى بَدْرٍ يَكْتُمُ إِيْمَانَهُ، فَلَمَّا الْتَقَى الجَمْعَانِ، تَح… |
| abdur-rahman-ibn-awf | appearance | لَهُ جُمَّةٌ أَسْفَلَ مِنْ أُذُنَيْهِ، أَعْنَقَ، ضَخْمَ الكَتِفَيْنِ. كَانَ سَاقِطَ الثَّن… | السير 1/75 | كَانَ سَاقِطَ الثَّنِيَّتَيْنِ، أَهْتَمَ، أَعْسَرَ، أَعْرَجَ، كَانَ أُصِيْبَ يَوْمَ أُحُدٍ… |
| abdur-rahman-ibn-awf | deathYearHijri | 32 AH | السير 1/92 | سَنَةِ اثْنَتَيْنِ وَثَلاَثِيْنَ |
| abdur-rahman-ibn-awf | virtue | شَهِدَ لَهُ بِالجَنَّةِ، وَأَنَّهُ مِنْ أَهْلِ بَدْرٍ وَأَنَّهُ صَلَّى خَلْفَ عَبْدِ الرَّ… | السير 1/78؛ السير 1/79؛ السير 1/81؛ السير 1/86 | وَهُوَ أَحَدُ الثَّمَانِيَةِ الَّذِيْنَ بَادَرُوا إِلَى الإِسْلاَمِ |
| abu-abs | fullName | أَبُو عَبْسٍ بنُ جَبْرِ بنِ عَمْرٍو الأَوْسِيُّ بنِ زَيْدِ بنِ جُشَمَ بنِ حَارِثَةَ بنِ ال… | السير 4/188؛ السير 4/189 | أَبُو عَبْسٍ بنُ جَبْرِ بنِ عَمْرٍو بنِ زَيْدِ بنِ جُشَمَ بنِ حَارِثَةَ بنِ الحَارِثِ وَاس… |
| abu-al-as-ibn-al-rabi | fullName | أَبُو العَاصِ بنُ الرَّبِيْعِ بنِ عَبْدِ العُزَّى القُرَشِيُّ بنِ عَبْدِ شَمْسٍ بنِ عَبْدِ… | السير 4/330 | أَبُو العَاصِ بنُ الرَّبِيْعِ بنِ عَبْدِ العُزَّى بنِ عَبْدِ شَمْسٍ بنِ عَبْدِ مَنَافٍ بنِ… |
| abu-al-haytham-ibn-at-tayyihan | fullName | مَالِكُ بنُ التَّيِّهَانِ الأَنْصَارِيُّ بنِ بَلِيِّ بنِ عَمْرِو بنِ الحَافِ بنِ قُضَاعَةَ… | السير 4/189 | مَالِكُ بنُ التَّيِّهَانِ بنِ بَلِيِّ بنِ عَمْرِو بنِ الحَافِ بنِ قُضَاعَةَ |
| abu-bakr-as-siddiq | virtue | كان مألفا لقومه محببا سهلا، أنسب قريش لقريش، فجعل لما أسلم يدعو من وثق به، فأسلم بدعائه عث… | السير السيرة 1/112 | أول من آمن من الرجال |
| abu-dujanah-al-ansari | virtue | وَكَانَ سَيْفُ أَبِي دُجَانَةَ غَيْرَ ذَمِيْمٍ. فَأَخَذَهُ بِذَلِكَ الشَّرْطِ. خَرَجَ بِسَ… | السير 4/244؛ السير 4/245 | وَكَانَ سَيْفُ أَبِي دُجَانَةَ غَيْرَ ذَمِيْمٍ. وَذَلِكَ أَنَّ النَّبِيَّ -صَلَّى اللَّهُ … |
| abu-jandal | fullName | العَاصُ بنُ سُهَيْلِ بنِ عَمْرٍو العَامِرِيُّ بنِ عَبْدِ شَمْسٍ بنِ عَبْدِ وُدٍّ بنِ نَصْر… | السير 4/192 | أَبُو جَنْدَلٍ العَاصُ بنُ سُهَيْلِ بنِ عَمْرٍو بنِ عَبْدِ شَمْسٍ بنِ عَبْدِ وُدٍّ بنِ نَص… |
| abu-salamah | deathYearHijri | 4 AH | السير السيرة 1/466؛ السير السيرة 1/444 | سَنَةِ ثَلاَثٍ مِنَ الهِجْرَةِ |
| abu-sufyan-ibn-al-harith | virtue | أَحَبَّ أَبَا سُفْيَانَ هَذَا، وَشَهِدَ لَهُ بِالجَنَّةِ، وَقَالَ: (أَرْجُو أَنْ يَكُوْنَ … | السير 4/204؛ السير 4/203؛ السير 4/205 | وَلَزِمَ هُوَ وَالعَبَّاسُ رَسُوْلَ اللهِ يَوْمَ حُنَيْنٍ إِذْ فَرَّ النَّاسُ، وَأَخَذَ بِ… |
| abu-sufyan-ibn-harb | virtue | مِنْ دُهَاةِ العَرَبِ، وَمِنْ أَهْلِ الرَّأْيِ وَالشَّرَفِ فِيْهِمْ وَكَانَ يَوْمَئِذٍ قَد… | السير 5/106؛ السير 5/107 | وَكَانَ تَحْتَ رَايَةِ وَلَدِهِ يَزِيْدَ، فَكَانَ يَصِيْحُ: يَا نَصْرَ اللهِ اقْتَرِبْ |
| abu-talha-al-ansari | fullName | زيد بن سهل بن الأسود بن حرام بن عمرو بن زيد مناة بن عدي بن عمرو بن مالك بن النجار الأنصاري… | السير 5/27 | زَيْدُ بنُ سَهْلِ بنِ الأَسْوَدِ بنِ حَرَامِ بنِ عَمْرِو بنِ زَيْدِ مَنَاةَ بنِ عَدِيِّ بن… |
| abu-ubaydah-ibn-al-jarrah | fullName | عَامِرُ بنُ عَبْدِ اللهِ بنِ الجَرَّاحِ بنِ هِلاَلِ بنِ أُهَيْبِ بنِ ضَبَّةَ بنِ الحَارِثِ… | السير 1/5 | أَبُو عُبَيْدَةَ بنُ الجَرَّاحِ عَامِرُ بنُ عَبْدِ اللهِ بنِ الجَرَّاحِ بنِ هِلاَلِ بنِ أُ… |
| abu-ubaydah-ibn-al-jarrah | deathYearHijri | 18 AH | السير 1/23 | سَنَةِ ثَمَانِ عَشْرَةَ |
| aisha-bint-abi-bakr | fullName | بِنْتُ الإِمَامِ الصِّدِّيْقِ الأَكْبَرِ، خَلِيْفَةِ رَسُوْلِ اللهِ -صَلَّى اللَّهُ عَلَيْ… | السير 5/135 | عَائِشَةُ بِنْتُ الصِّدِّيْقِ أَبِي بَكْرٍ عَبْدِ اللهِ بنِ أَبِي قُحَافَةَ عُثْمَانَ بنِ … |
| al-abbas-ibn-abd-al-muttalib | appearance | شَرِيْفاً، مَهِيْباً، عَاقِلاً، جَمِيْلاً، أَبْيَضَ، بَضّاً، لَهُ ضَفِيْرَتَانِ، مُعْتَدِل… | السير 5/79؛ السير 5/80؛ السير 5/95 | كَانَ العَبَّاسُ شَرِيْفاً، مَهِيْباً، عَاقِلاً، جَمِيْلاً، أَبْيَضَ، بَضّاً، لَهُ ضَفِيْر… |
| al-abbas-ibn-abd-al-muttalib | virtue | إِنَّ عَمَّ الرَّجُلِ صِنْوُ أَبِيْهِ، مَنْ آذَى العَبَّاسَ فَقَدْ آذَانِي فَإِنَّ العَبَّ… | السير 5/87؛ السير 5/90؛ السير 5/88؛ السير 5/89؛ السير 5/91؛ السير 5/93؛ السير 5/92؛ السير 5/79؛ السير 5/80؛ السير 5/94؛ السير 5/95؛ السير 5/96 | وَثَبَتَ أَنَّ العَبَّاسَ كَانَ يَوْمَ حُنِيْنٍ، وَقْتَ الهَزِيْمَةِ، آخِذاً بِلِجَامِ بَغ… |
| al-ala-ibn-al-hadrami | virtue | وَلاَّهُ رَسُوْلُ اللهِ -صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ- البَحْرَيْنِ، ثُمَّ وَلِيَهَا … | السير 4/263؛ السير 4/264؛ السير 4/265 | وَمِنْ سَادَةِ المُهَاجِرِيْنَ |
| al-ashath-ibn-qais | deathYearHijri | 40 AH | السير 5/42 | سَنَةَ أَرْبَعِيْنَ |
| al-baraa-ibn-malik | fullName | البَرَاءُ بنُ مَالِكِ بنِ النَّضْرِ بنِ ضَمْضَمٍ الأَنْصَارِيُّ بنِ زَيْدِ بنِ حَرَامِ بنِ… | السير 4/195 | البَرَاءُ بنُ مَالِكِ بنِ النَّضْرِ بنِ ضَمْضَمٍ بنِ زَيْدِ بنِ حَرَامِ بنِ جُنْدَبِ بنِ ع… |
| al-baraa-ibn-malik | virtue | البَطَلُ الكَرَّارُ، صَاحِبُ رَسُوْلِ اللهِ -صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ- لاَ تَسْتَ… | السير 4/195؛ السير 4/196؛ السير 4/197؛ السير 4/198 | وَقَدِ اشْتُهِرَ أَنَّ البَرَاءَ قَتَلَ فِي حُرُوْبِهِ مَائَةَ نَفْسٍ مِنَ الشُّجْعَانِ مُ… |
| al-baraa-ibn-marur | virtue | أول من بايع ليلة العقبة الأولى، فاضل تقي فقيه النفس، وأجل السبعين يومها. ولما ذكر له صلاته… | السير السيرة 1/293؛ السير 4/267؛ السير 4/268 | وَكَانَ أَوَّلَ مَنْ بَايَعَ لَيْلَةَ العَقَبَةِ الأُوْلَى |
| al-hakam-ibn-abi-al-as | kunya | أَبَا مَرْوَانَ | السير 5/107 | أَبُو مَرْوَانَ |
| ali-ibn-abi-talib | virtue | عمد علي فرقد على فراش رسول الله صلى الله عليه وسلم ليلة خروجه مهاجرا، يواري عنه العيون. | السير السيرة 1/262 | أول من أسلم علي |
| ammar-ibn-yasir | virtue | قال صلى الله عليه وسلم: (ويح عمار، تقتله الفئة الباغية، يدعوهم إلى الجنة ويدعونه إلى النار… | السير السيرة 1/292 | مَرْحَباً بِالطَّيِّبِ المُطَيَّبِ |
| aqil-ibn-abi-talib | kunya | أَبَا يَزِيْدَ | السير 4/218؛ السير 4/219 | أَبُو يَزِيْدَ |
| aqil-ibn-abi-talib | virtue | أَنَّ رَسُوْلَ اللهِ -صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ- قَالَ لِعَقِيْلٍ: (يَا أَبَا يَزِ… | السير 4/219 | وَكَانَ بَسَّاماً، مَزَّاحاً، عَلاَّمَةٌ بِالنَّسَبِ وَأَيَّامِ العَرَبِ |
| asad-ibn-zurarah | virtue | كان من سادة الأنصار ومن نقبائهم الأبرار، ولم يجعل النبي صلى الله عليه وسلم على بني النجار … | السير السيرة 1/286؛ السير 4/300؛ السير 4/302 | مِنْ كُبَرَاءِ الصَّحَابَةِ |
| asma-bint-al-numan-al-kindiyyah | fullName | أسماء بنت النعمان بن أبي الجون الكندي | السير 2/258؛ السير 2/259 | الكِنْدِيَّةُ |
| az-zubayr-ibn-al-awwam | appearance | كَانَ رَجُلاً طَوِيْلاً ، إِذَا رَكِبَ خَطَّتْ رِجْلاهُ الأَرْضَ، وَكَانَ خَفِيْفَ اللِّحْ… | السير 1/42؛ السير 1/45 | وَقَدْ وَرَدَ أَنَّ الزُّبَيْرَ كَانَ رَجُلاً طَوِيْلاً ، إِذَا رَكِبَ خَطَّتْ رِجْلاهُ ال… |
| az-zubayr-ibn-al-awwam | deathYearHijri | 36 AH | السير 1/64 | سَنَةَ سِتٍّ وَثَلاَثِيْنَ |
| fatimah-bint-muhammad | fullName | بِنْتُ سَيِّدِ الخَلْقِ رَسُوْلِ اللهِ -صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ- أَبِي القَاسِمِ… | السير 2/119 | فَاطِمَةُ بِنْتُ مُحَمَّدِ بنِ عَبْدِ اللهِ بنِ عَبْدِ المُطَّلِبِ بنِ هَاشِمِ بنِ عَبْدِ … |
| fatimah-bint-muhammad | virtue | البَضْعَةُ النَّبَوِيَّةُ سَيِّدَةُ نِسَاءِ أَهْلِ الجَنَّةِ وَتَزَوَّجَهَا الإِمَامُ عَلِ… | السير 2/118؛ السير 2/119؛ السير 2/123 | سَيِّدَةُ نِسَاءِ العَالَمِيْنَ فِي زَمَانِهَا، البَضْعَةُ النَّبَوِيَّةُ، وَالجِهَةُ المُ… |
| hafsa-bint-umar | virtue | فَإَنَّهَا صَوَّامَةٌ، قَوَّامَةٌ، وَإِنَّهَا زَوْجَتُكَ فِي الجَنَّةِ | السير 5/231 | السِّتْرُ الرَّفِيْعُ |
| hamzah-ibn-abd-al-muttalib | virtue | كان أعز فتى في قريش وأشده شكيمة، فلما أسلم عرفت قريش أن رسول الله صلى الله عليه وسلم قد عز… | السير السيرة 1/137؛ السير السيرة 1/410 | لَمَّا أَسْلَمَ حَمْزَةُ عَلِمَتْ قُرَيْشٌ أَنَّ رَسُوْلَ اللهِ -صَلَّى اللَّهُ عَلَيْهِ و… |
| ikrimah-ibn-abi-jahl | fullName | عِكْرِمَةُ بنُ أَبِي جَهْلٍ عَمْرِو بنِ هِشَامٍ المَخْزُوْمِيُّ بنِ المُغِيْرَةِ بنِ عَبْد… | السير 4/323 | عِكْرِمَةُ بنُ أَبِي جَهْلٍ عَمْرِو بنِ هِشَامٍ بنِ المُغِيْرَةِ بنِ عَبْدِ اللهِ بنِ عُمَ… |
| jaafar-ibn-abi-talib | fullName | جَعْفَرُ بنُ أَبِي طَالِبٍ عَبْدِ مَنَافٍ الهَاشِمِيُّ ابْنُ عَمِّ رَسُوْلِ اللهِ -صَلَّى … | السير 4/206 | جَعْفَرُ بنُ أَبِي طَالِبٍ عَبْدِ مَنَافٍ بنِ عَبْدِ المُطَّلِبِ بنِ هَاشِمِ بنِ عَبْدِ مَ… |
| jaafar-ibn-abi-talib | virtue | أَشْبَهَ خَلْقُكَ خَلْقِي، وَأَشْبَهَ خُلُقُكَ خُلُقِي، فَأَنْتَ مِنِّي وَمِنْ شَجَرَتِي ر… | السير 4/214؛ السير 4/212؛ السير 4/216؛ السير 4/217 | أَشْبَهْتَ خَلْقِي وَخُلُقِي |
| jabr-ibn-atik | fullName | جَبْرُ بنُ عَتِيْكِ بنِ قَيْسِ بنِ هَيْشَةَ بنِ الحَارِثِ بنِ أُمَيَّةَ بنِ مُعَاوِيَةَ بن… | السير 5/36 | جَبْرُ بنُ عَتِيْكِ بنِ قَيْسِ بنِ هَيْشَةَ بنِ الحَارِثِ الأَنْصَارِيُّ بنِ أُمَيَّةَ بنِ… |
| juwayriyah-bint-al-harith | fullName | جُوَيْرِيَةُ أُمُّ المُؤْمِنِيْنَ بِنْتُ الحَارِثِ بنِ أَبِي ضِرَارٍ المُصْطَلِقِيَّةُ | السير 5/261 | جُوَيْرِيَةُ بِنْتُ الحَارِثِ بنِ أَبِي ضِرَارٍ المُصْطَلِقِيَّةُ |
| khadijah-bint-khuwaylid | fullName | خديجة بنت خويلد بن أسد بن عبد العزى بن قصي بن كلاب القرشية الأسدية | السير 2/109 | خَدِيْجَةُ ابْنَةُ خُوَيْلِدِ بنِ أَسَدِ بنِ عَبْدِ العُزَّى بنِ قُصَيِّ بنِ كِلاَبٍ القُر… |
| khadijah-bint-khuwaylid | virtue | قال صلى الله عليه وسلم: (والله لقد آمنت بي إذ كفر بي الناس، وآوتني إذ رفضني الناس، وصدقتني… | السير السيرة 1/195 | وَسَيِّدَةُ نِسَاءِ العَالَمِيْنَ فِي زَمَانِهَا |
| khubayb-ibn-adi | placeOfDeathArabic | مَكَّةَ | السير 4/246 | التَّنْعِيْمِ |
| muadh-ibn-amr-ibn-al-jumuh | virtue | وَضَرَبَنِي ابْنُهُ عِكْرِمَةُ بنُ أَبِي جَهْلٍ عَلَى عَاتِقِي، فَطَرَحَ يَدِي، وَبَقِيَتْ… | السير 4/250؛ السير 4/251 | فَنَظَرَ فِي السَّيْفَيْنِ، فَقَالَ: (كِلاَكُمَا قَتَلَهُ) . وَقَضَى بِسَلَبِهِ لِمُعَاذِ … |
| musab-ibn-umayr | virtue | بعثه رسول الله صلى الله عليه وسلم إلى المدينة يقرئهم ويفقههم في الدين، فكان يسمى بها المقر… | السير السيرة 1/242؛ السير السيرة 1/244 | أَوَّلُ مَنْ قَدِمَ عَلَيْنَا مِنَ المُهَاجِرِيْنَ مُصْعَبُ بنُ عُمَيْرٍ |
| prophet-muhammad | deathYearHijri | 11 AH | السير السيرة 2/471 | سنة إحدى عشرة |
| prophet-muhammad | virtue | خاتم النبيين وسيد المرسلين، اصطفاه الله من بني هاشم، وهو دعوة أبيه إبراهيم وبشرى عيسى، وقا… | السير السيرة 1/47؛ السير السيرة 1/39 | إني عبد الله وخاتم النبيين، وإن آدم لمنجدل في طينته، وسأخبركم عن ذلك: دعوة أبي إبراهيم وبش… |
| saad-ibn-abi-waqqas | fullName | سَعْدُ بنُ أَبِي وَقَّاصٍ مَالِكِ بنِ أُهَيْبِ بنِ عَبْدِ مَنَافِ بنِ زُهْرَةَ بنِ كِلاَبِ… | السير 1/92-93 | سَعْدُ بنُ أَبِي وَقَّاصٍ مَالِكِ بنِ أُهَيْبٍ بن عَبْدِ مَنَافٍ بنِ زُهْرَةَ بنِ كِلاَبِ … |
| saad-ibn-abi-waqqas | appearance | كَانَ أَبِي رَجُلاً قَصِيْراً، دَحْدَاحاً، غَلِيْظاً، ذَا هَامَةٍ، شَثْنَ الأَصَابِعِ، أَش… | السير 1/97 | وَكَانَ قَصِيْراً، دَحْدَاحاً، شَثْنَ الأَصَابِعِ، غَلِيْظاً، ذَا هَامَةٍ |
| saad-ibn-abi-waqqas | deathYearHijri | 55 AH | السير 1/123؛ السير 1/97 | سَنَةَ خَمْسٍ وَخَمْسِيْنَ |
| saad-ibn-abi-waqqas | virtue | جَمَعَ لَهُ رَسُوْلُ اللهِ -صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ- أَبَوَيْهِ يَوْمَ أُحُدٍ، و… | السير 1/98؛ السير 1/110؛ السير 1/111؛ السير 1/115؛ السير السيرة 1/114 | مَا أَسْلَمَ أَحَداً فِي اليَوْمِ الَّذِي أَسْلَمْتُ، وَلَقَدْ مَكَثْتُ سَبْعَ لَيَالٍ، وَ… |
| saad-ibn-al-rabi | fullName | سعد بن الربيع بن عمرو بن أبي زهير بن مالك بن امرئ القيس بن مالك بن ثعلبة بن كعب بن الخزرج … | السير 4/318 | سَعْدُ بنُ الرَّبِيْعِ بنِ عَمْرِو بنِ أَبِي زُهَيْرٍ بنِ مَالِكِ بنِ امْرِئِ القَيْسِ بنِ… |
| saad-ibn-muadh | deathYearHijri | 5 AH | السير السيرة 1/516 | سَنَةَ خَمْسٍ |
| saad-ibn-muadh | virtue | أسلم على يد مصعب بن عمير، ثم قال لقومه: كلام رجالكم ونسائكم علي حرام حتى تؤمنوا، فما أمسى … | السير السيرة 1/245؛ السير السيرة 1/517 | الَّذِي اهْتَزَّ العَرْشُ لِمَوْتِهِ |
| saad-ibn-ubadah | deathYearHijri | 16 AH | السير 4/278 | سَنَةَ أَرْبَعَ عَشْرَةَ |
| saeed-ibn-zaid | fullName | سَعِيْدُ بنُ زَيْدِ بنِ عَمْرِو بنِ نُفَيْلٍ العَدَوِيُّ بنِ عَبْدِ العُزَّى بنِ رِيَاحِ ب… | السير 1/124 | سَعِيْدُ بنُ زَيْدِ بنِ عَمْرِو بنِ نُفَيْلٍ بنِ عَبْدِ العُزَّى بنِ رِيَاحِ بنِ قُرْطِ بن… |
| saeed-ibn-zaid | deathYearHijri | 51 AH | السير 1/140 | سَنَةَ إِحْدَى وَخَمْسِيْنَ |
| saeed-ibn-zaid | virtue | شَهِدَ سَعِيْدٌ أُحُداً، وَالخَنْدَقَ، وَالحُدَيْبِيَةَ، وَالمَشَاهِدَ | السير 1/137 | شَهِدَ المَشَاهِدَ مَعَ رَسُوْلِ اللهِ -صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ- |
| safiyyah-bint-abd-al-muttalib | deathYearHijri | 20 AH | السير 5/271 | فِي سَنَةِ عِشْرِيْنَ |
| safiyyah-bint-abd-al-muttalib | virtue | أَنَا أَوَّلُ امْرَأَةٍ قَتَلَتْ رَجُلاً يَا فَاطِمَةَ بِنْتَ مُحَمَّدٍ، يَا صَفِيَّةَ بِن… | السير 5/270؛ السير 5/271 | وَلَقَدْ وَجَدَتْ عَلَى مَصْرَعِ أَخِيْهَا حَمْزَةَ، وَصَبَرَتْ، وَاحْتَسَبَتْ |
| safiyyah-bint-huyayy | virtue | أُمُّ المُؤْمِنِيْنَ شَرِيْفَةً، عَاقِلَةً، ذَاتَ حَسَبٍ، وَجَمَالٍ، وَدِيْنٍ ذَاتَ حِلْمٍ… | السير 2/231؛ السير 2/232؛ السير 2/235 | مِنْ سِبْطِ اللاَّوِي بنِ نَبِيِّ اللهِ إِسْرَائِيْلَ بنِ إِسْحَاقَ بنِ إِبْرَاهِيْمَ - عَ… |
| sawdah-bint-zamah | fullName | سَوْدَةُ أُمُّ المُؤْمِنِيْنَ بِنْتُ زَمْعَةَ بنِ قَيْسٍ العَامِرِيَّةُ القُرَشِيَّةُ، الع… | السير السيرة 2/265 | سَوْدَةُ بِنْتُ زَمْعَةَ بنِ قَيْسٍ العَامِرِيَّةُ |
| talhah-ibn-ubaydullah | fullName | طَلْحَةُ بنُ عُبَيْدِ اللهِ بنِ عُثْمَانَ بنِ عَمْرٍو التَّيْمِيُّ بنِ كَعْبِ بنِ سَعْدِ ب… | السير 1/23 | طَلْحَةُ بنُ عُبَيْدِ اللهِ بنِ عُثْمَانَ بنِ عَمْرٍو بنِ كَعْبِ بنِ سَعْدِ بنِ تَيْمِ بنِ… |
| talhah-ibn-ubaydullah | deathYearHijri | 36 AH | السير 1/40 | فِي سَنَةِ سِتٍّ وَثَلاَثِيْنَ |
| talhah-ibn-ubaydullah | virtue | أَحَدُ العَشَرَةِ المَشْهُوْدِ لَهُم بِالجَنَّةِ، وَمِمَّنْ سَبَقَ إِلَى الإِسْلاَمِ. وَقَ… | السير 1/24؛ السير 1/25-26؛ السير 1/28؛ السير 1/29؛ السير 1/30؛ السير السيرة 1/113 | أَوجب طَلْحَةُ |
| umm-salamah | fullName | هند بنت أبي أمية بن المغيرة بن عبد الله بن عمر بن مخزوم القرشية المخزومية | السير السيرة 1/465 | هِنْدُ بِنْتُ أَبِي أُمَيَّةَ بنِ المُغِيْرَةِ بنِ عَبْدِ اللهِ بنِ عُمَرَ بنِ مَخْزُوْم ب… |
| usayd-ibn-al-hudayr | fullName | أُسَيْدُ بنُ الحُضَيْرِ بنِ سِمَاكِ بنِ عَتِيْكٍ الأَنْصَارِيُّ بنِ نَافِعِ بنِ امْرِئِ ال… | السير 4/340 | أُسَيْدُ بنُ الحُضَيْرِ بنِ سِمَاكِ بنِ عَتِيْكٍ بنِ نَافِعِ بنِ امْرِئِ القَيْسِ بنِ زَيْ… |
| uthman-ibn-affan | virtue | خرج بامرأته رقية بنت رسول الله صلى الله عليه وسلم إلى الحبشة، فقال صلى الله عليه وسلم: (صح… | السير السيرة 1/146 | صاحب الهجرتين |
| zaid-ibn-harithah | fullName | زيد بن حارثة بن شراحيل بن كعب بن عبد العزى بن يزيد بن امرئ القيس بن عامر بن النعمان الكلبي | السير 4/220 | زَيْدُ بنُ حَارِثَةَ بنِ شرَاحِيْلَ - أَوْ شُرَحْبِيْلَ - بنِ كَعْبِ بنِ عَبْدِ العُزَّى ب… |
| zaid-ibn-harithah | appearance | وَكَانَ قَصِيْراً، شَدِيْدَ الأُدْمَةِ، أَفْطَسَ | السير 4/222 | أَنَّهُ كَانَ شَدِيْدَ البَيَاضِ |
| zaynab-bint-jahsh | fullName | زينب بنت جحش بن رئاب الأسدي | السير السيرة 1/466 | زَيْنَبُ بِنْتُ جَحْشِ بنِ رِيَابٍ |
| zaynab-bint-khuzaymah | fullName | زينب بنت خزيمة بن الحارث بن عبد الله بن عمرو بن عبد مناف بن هلال بن عامر بن صعصعة القيسية … | السير السيرة 1/465 | زَيْنَبُ بِنْتُ خُزَيْمَةَ بنِ الحَارِثِ بنِ عَبْدِ اللهِ الهِلاَلِيَّةُ |

## Cited values, absent (158)

| person | kind | catalog value | where | 
|---|---|---|---|
| aban-ibn-said | title | صحابي | السير 4/261 |
| aban-ibn-said | virtue | تَأَخَّرَ إِسْلاَمُهُ، وَكَانَ تَاجِراً مُوْسِراً، سَافَرَ إِلَى الشَّامِ، وَهُوَ الَّذِي … | السير 4/261 |
| abbad-ibn-bishr | tribalAffiliation | الأنصاري، الأوسي، الأشهلي، البدري | السير 4/337؛ السير 4/339 |
| abbad-ibn-bishr | title | صحابي | السير 4/337 |
| abdullah-ibn-abdullah-ibn-al-harith-ibn-nawfal | virtue | وَكَانَ مِنْ صَحَابَةِ سُلَيْمَانَ الخَلِيْفَةِ قَالَ ابْنُ سَعْدٍ: ثِقَةٌ، قَلِيْلُ الحَد… | السير 4/202 |
| abdullah-ibn-abdullah-ibn-ubayy | tribalAffiliation | الأَنْصَارِيُّ، الخَزْرَجِيُّ | السير 4/321 |
| abdullah-ibn-abdullah-ibn-ubayy | title | صحابي | السير 4/322 |
| abdullah-ibn-al-harith-ibn-abd-al-muttalib | virtue | هُوَ سَعِيْدٌ، أَدْرَكَتْهُ السَّعَادَةُ | السير 4/259 |
| abdullah-ibn-suhail | placeOfDeathArabic | اسْتُشْهِدَ يَوْمَ اليَمَامَةِ | السير 4/193 |
| abdur-rahman-ibn-awf | placeOfDeathArabic | البَقِيْع | السير 1/92 |
| abdur-rahman-ibn-awf | title | صحابي | السير 1/86 |
| abdur-rahman-ibn-awf | tie PACT_BROTHER | saad-ibn-al-rabi | السير 1/91 |
| abdur-rahman-ibn-awf | tie PACT_BROTHER | uthman-ibn-affan | السير 1/76 |
| abu-al-haytham-ibn-at-tayyihan | tribalAffiliation | حَلِيْفُ بَنِي عَبْدِ الأَشْهَلِ | السير 4/189 |
| abu-al-haytham-ibn-at-tayyihan | tie PACT_BROTHER | uthman-ibn-mazun | السير 4/190 |
| abu-al-haytham-ibn-at-tayyihan | virtue | كَانَ أَبُو الهَيْثَمِ يَكْرَهُ الأَصْنَامَ فِي الجَاهِلِيَّةِ، وَيُؤَفِّفُ بِهَا، وَيَقُو… | السير 4/190 |
| abu-bakr-as-siddiq | title | السابقون | السير السيرة 1/112 |
| abu-bakr-as-siddiq | title | القرينان | السير السيرة 1/113 |
| abu-bakr-as-siddiq | tie CALLED_TO_ISLAM | uthman-ibn-affan | السير السيرة 1/112 |
| abu-bakr-as-siddiq | tie CALLED_TO_ISLAM | az-zubayr-ibn-al-awwam | السير السيرة 1/112 |
| abu-bakr-as-siddiq | tie CALLED_TO_ISLAM | abdur-rahman-ibn-awf | السير السيرة 1/112 |
| abu-bakr-as-siddiq | tie CALLED_TO_ISLAM | talhah-ibn-ubaydullah | السير السيرة 1/112 |
| abu-bakr-as-siddiq | tie CALLED_TO_ISLAM | saad-ibn-abi-waqqas | السير السيرة 1/112 |
| abu-dharr-al-ghifari | title | صحابي | السير 5/46 |
| abu-dujanah-al-ansari | title | صحابي | السير 4/244 |
| abu-hudhayfah | tie BROTHER | musab-ibn-umayr | السير 1/166 |
| abu-jandal | tie HALF_BROTHER | abdullah-ibn-suhail | السير 4/193 |
| abu-sufyan-ibn-al-harith | title | صحابي | السير 4/204 |
| abu-sufyan-ibn-harb | title | صحابي | السير 5/106 |
| abu-sufyan-ibn-harb | tie FATHER_IN_LAW | prophet-muhammad | السير 5/107؛ السير 5/106 |
| abu-talha-al-ansari | title | صحابي | السير 5/27 |
| abu-ubaydah-ibn-al-jarrah | placeOfDeathArabic | فِحْل | السير 1/23 |
| abu-ubaydah-ibn-al-jarrah | title | صحابي | السير 1/6؛ السير 1/11 |
| al-abbas-ibn-abd-al-muttalib | title | صحابي | السير 5/78؛ السير 5/96؛ السير 5/88 |
| al-abbas-ibn-abd-al-muttalib | tie PATERNAL_UNCLE | aqil-ibn-abi-talib | السير 5/81 |
| al-ala-ibn-al-hadrami | title | صحابي | السير 4/262 |
| al-ashath-ibn-qais | title | صحابي | السير 5/38 |
| al-ashath-ibn-qais | virtue | فَكَفَّرَ عَنْ يَمِيْنِهِ بِخَمْسَةَ عَشَرَ أَلْفاً قَبَّحَكَ اللهُ مِنْ مَالٍ! أَمَا وَال… | السير 5/41 |
| al-baraa-ibn-marur | tribalAffiliation | الخزرجي، الأنصاري، السلمي، نقيب بني سلمة | السير 4/267 |
| al-baraa-ibn-marur | title | صحابي | السير 4/267 |
| al-hakam-ibn-abi-al-as | title | صحابي | السير 5/107 |
| al-harith-ibn-nawfal | virtue | أَسْلَمَ مَعَ أَبِيْهِ، وَوَلِيَ مَكَّةَ لِعُمَرَ وَعُثْمَانَ. وَقَدِ اسْتَعْمَلَهُ النَّب… | السير 4/199 |
| al-husayn-ibn-ali | birthYearHijri | 4 AH | السير السيرة 1/462 |
| al-kilabiyyah | tie WIFE | prophet-muhammad | السير 2/492؛ السير 2/493؛ السير 2/494 |
| amir-ibn-al-bukayr | placeOfDeathArabic | اليَمَامَةِ | السير 4/187 |
| amir-ibn-al-bukayr | tie PACT_BROTHER | thabit-ibn-qais | السير 4/187 |
| amir-ibn-rabiah | tribalAffiliation | حليف آل الخطاب | السير السيرة 1/112 |
| ammar-ibn-yasir | tribalAffiliation | حليف بني مخزوم | السير السيرة 1/113 |
| amr-ibn-said-al-umawi | title | صحابي | السير 4/261؛ السير 4/262 |
| amr-ibn-said-al-umawi | virtue | لَهُ هِجْرَتَانِ: إِلَى الحَبَشَةِ، ثُمَّ إِلَى المَدِيْنَةِ أَنَّ أَعْمَامَهُ؛ خَالِداً، … | السير 4/261؛ السير 4/262 |
| aqil-ibn-abi-talib | title | صحابي | السير 4/219 |
| aqil-ibn-al-bukayr | tie PACT_BROTHER | mubashshir-ibn-abd-al-mundhir | السير 1/185 |
| aqil-ibn-al-bukayr | virtue | كَانَ اسْمُهُ غَافِلاً، فَسَمَّاهُ رَسُوْلُ اللهِ -صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ- عَاق… | السير 1/185 |
| asad-ibn-zurarah | tribalAffiliation | الأنصاري، الخزرجي، النجاري | السير 4/299 |
| asad-ibn-zurarah | title | صحابي | السير 4/299 |
| asma-bint-abi-bakr | title | ذات النطاقين | السير السيرة 1/267 |
| asma-bint-al-numan-al-kindiyyah | appearance | وصفها أبوها بأنها أجمل أيم (امرأة لا زوج لها) في العرب | السير 2/258 |
| asma-bint-al-numan-al-kindiyyah | tie DAUGHTER | al-numan-ibn-abi-al-jawn-al-kindi | السير 2/258؛ السير 2/259 |
| asma-bint-al-numan-al-kindiyyah | tie WIFE | al-muhajir-ibn-abi-umayyah-al-makhzumi | السير 2/260 |
| at-tufayl-ibn-amr-ad-dawsi | tribalAffiliation | الدَّوْسِيُّ مِنَ الأَزْدِ | السير 4/344 |
| at-tufayl-ibn-amr-ad-dawsi | placeOfDeathArabic | اليَمَامَةِ | السير 4/346 |
| at-tufayl-ibn-amr-ad-dawsi | title | صحابي | السير 4/344 |
| az-zubayr-ibn-al-awwam | title | صحابي | السير 1/43 |
| bilal-ibn-rabah | appearance | رَجُلاً آدَمَ، شَدِيْدَ الأُدْمَةِ، نَحِيْفاً، طُوَالاً، أَجْنَأَ ، لَهُ شَعْرٌ كَثِيْرٌ، … | السير 4/359 |
| bilal-ibn-rabah | title | صحابي | السير 4/347 |
| bishr-ibn-al-baraa | title | صحابي | السير 4/269 |
| fatimah-bint-asad | title | صحابي | السير 5/118 |
| fatimah-bint-muhammad | appearance | جَاءتْ فَاطِمَةُ تَمْشِي مَا تُخْطِئُ مِشْيَتُهَا مِشْيَةَ رَسُوْلِ اللهِ -صَلَّى اللَّهُ … | السير 2/120؛ السير 2/127 |
| hamzah-ibn-abd-al-muttalib | title | أسد الله | السير السيرة 1/404 |
| hamzah-ibn-abd-al-muttalib | title | سيد الشهداء | السير 1/173 |
| hamzah-ibn-abd-al-muttalib | tie PATERNAL_UNCLE | prophet-muhammad | السير السيرة 1/49؛ السير السيرة 1/297؛ السير السيرة 1/410 |
| hamzah-ibn-abd-al-muttalib | tie MILK_BROTHER | prophet-muhammad | السير السيرة 1/49 |
| hatib-ibn-abi-baltaah | kunya | أَبِي بَلْتَعَةَ | السير 5/43 |
| hatib-ibn-abi-baltaah | tribalAffiliation | المَكِّيُّ، حَلِيْفُ بَنِي أَسَدِ بنِ عَبْدِ العُزَّى بنِ قُصَيٍّ | السير 5/43 |
| hatib-ibn-abi-baltaah | title | صحابي | السير 5/43 |
| ikrimah-ibn-abi-jahl | title | صحابي | السير 4/323؛ السير 4/324 |
| iyas-ibn-al-bukayr | tie PACT_BROTHER | al-harith-ibn-khazamah | السير 1/186 |
| jaafar-ibn-abi-talib | tie PACT_BROTHER | muadh-ibn-jabal | السير 4/213 |
| jabr-ibn-atik | deathYearHijri | 42 | السير 5/36 |
| jabr-ibn-atik | tie PACT_BROTHER | khabbab-ibn-al-aratt | السير 5/36 |
| jabr-ibn-atik | tie PATERNAL_UNCLE | al-harith-ibn-qais-ibn-hayshah-al-awsi | السير 5/37 |
| juwayriyah-bint-al-harith | title | صحابي | السير 5/261 |
| khabbab-ibn-al-aratt | tribalAffiliation | حليف بني زهرة | السير السيرة 1/112 |
| khalid-ibn-al-bukayr | placeOfDeathArabic | الرَّجِيْعِ | السير 1/186 |
| khalid-ibn-al-bukayr | tie PACT_BROTHER | zayd-ibn-al-dathinah | السير 1/186 |
| khalid-ibn-said | title | صحابي | السير 4/260 |
| khalid-ibn-said | virtue | أَحَدُ السَّابِقِيْنَ الأَوَّلِيْنَ خَامِساً فِي الإِسْلاَمِ، وَهَاجَرَ إِلَى أَرْضِ الحَب… | السير 4/260 |
| khawlah-bint-hakim | tie WIFE | prophet-muhammad | السير 5/261 |
| khubayb-ibn-adi | title | صحابي | السير 4/246 |
| kulthum-ibn-al-hidm | title | صحابي | السير 4/242؛ السير 4/243 |
| maan-ibn-adi | title | صحابي | السير 4/320؛ السير 4/321 |
| muadh-ibn-amr-ibn-al-jumuh | tribalAffiliation | الخَزْرَجِيُّ، السَّلَمِيُّ، المَدَنِيُّ، البَدْرِيُّ، العَقَبِي | السير 4/249 |
| muadh-ibn-amr-ibn-al-jumuh | title | صحابي | السير 4/249 |
| muawwidh-ibn-afra | virtue | قال صلى الله عليه وسلم: (يرحم الله ابني عفراء، فهما شركاء في قتل فرعون هذه الأمة ورأس أئمة… | السير السيرة 1/310؛ السير السيرة 1/340؛ السير السيرة 1/314 |
| muawwidh-ibn-amr-ibn-al-jumuh | title | صحابي | السير 4/252 |
| muawwidh-ibn-amr-ibn-al-jumuh | virtue | شَهِدَ مَعَ أَخَوَيْهِ مُعَاذٍ وَخَلاَّدٍ بَدْرا | السير 4/252 |
| nawfal-ibn-al-harith | tie PACT_BROTHER | al-abbas-ibn-abd-al-muttalib | السير 4/199 |
| prophet-muhammad | title | السابقون | السير السيرة 1/112 |
| prophet-muhammad | title | المصطفى | السير السيرة 1/32 |
| prophet-muhammad | tie GRANDSON | abd-al-muttalib-ibn-hashim | السير السيرة 1/54 |
| prophet-muhammad | tie PATERNAL_NEPHEW | abu-talib | السير السيرة 1/54؛ السير السيرة 1/121 |
| prophet-muhammad | tie PATRON | zaid-ibn-harithah | السير السيرة 1/111 |
| qutaylah-bint-qais-al-kindiyyah | title | صحابي | السير 2/260 |
| qutaylah-bint-qais-al-kindiyyah | tie WIFE | prophet-muhammad | السير 2/260 |
| qutaylah-bint-qais-al-kindiyyah | tie COMPANION_OF | prophet-muhammad | السير 2/260 |
| rabiah-ibn-al-harith | title | صحابي | السير 4/257 |
| rabiah-ibn-al-harith | virtue | وَأَطْعَمَ رَسُوْلُ اللهِ -صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ- رَبِيْعَةَ بِخَيْبَرَ مَائَة… | السير 4/258 |
| saad-ibn-abi-waqqas | title | صحابي | السير 1/95 |
| saad-ibn-abi-waqqas | title | أول رامي | السير 1/93؛ السير 1/98 |
| saad-ibn-al-rabi | tribalAffiliation | الأَنْصَارِيُّ، الخَزْرَجِيُّ، الحَارِثِي | السير 4/318 |
| saad-ibn-al-rabi | title | صحابي | السير 4/318 |
| saad-ibn-al-rabi | tie PACT_BROTHER | abdur-rahman-ibn-awf | السير 4/318 |
| saad-ibn-khaythamah | tribalAffiliation | الأَنْصَارِيُّ، الأَوْسِيُّ، البَدْرِيُّ | السير 4/266 |
| saad-ibn-khaythamah | title | صحابي | السير 4/266 |
| saad-ibn-khaythamah | virtue | قَالُوا: وَكَانَ أَحَدَ النُّقَبَاءِ الاثْنَيْ عَشَرَ. آخَى النَّبِيُّ -صَلَّى اللَّهُ عَل… | السير 4/266 |
| saad-ibn-muadh | title | صحابي | السير 4/279 |
| saad-ibn-ubadah | title | صحابي | السير 4/272 |
| saeed-ibn-zaid | title | صحابي | السير 1/124 |
| safiyyah-bint-abd-al-muttalib | title | صحابي | السير 5/270 |
| safiyyah-bint-huyayy | appearance | ذَاتَ حَسَبٍ، وَجَمَالٍ | السير 2/232 |
| safiyyah-bint-huyayy | title | صحابي | السير 2/231؛ السير 2/232؛ السير 2/235 |
| salim-mawla-abi-hudhayfah | tie MAWLA | abu-hudhayfah | السير 1/167 |
| salim-mawla-abi-hudhayfah | tie PACT_BROTHER | abu-ubaydah-ibn-al-jarrah | السير 1/169 |
| sanaa-bint-asma-al-sulami | title | صحابي | السير 5/256 |
| sanaa-bint-asma-al-sulami | tie WIFE | prophet-muhammad | السير 5/256 |
| sawdah-bint-zamah | appearance | كَانَتْ سَيِّدَةً جَلِيْلَةً، نَبِيْلَةً، ضَخْمَةً | السير السيرة 2/265 |
| suhaib-ibn-sinan | tribalAffiliation | النمري حليف بني تميم | السير السيرة 1/113 |
| suhaib-ibn-sinan | title | صحابي | السير 5/18 |
| suhail-ibn-amr | placeOfDeathArabic | طَاعُوْنِ عَمَوَاسَ | السير 4/195 |
| talhah-ibn-ubaydullah | title | القرينان | السير السيرة 1/113 |
| talhah-ibn-ubaydullah | title | صحابي | السير 1/24؛ السير 1/28 |
| thabit-ibn-qais | tribalAffiliation | الأَنْصَارِيُّ الخَزْرَجِ | السير 4/308؛ السير 4/309 |
| thabit-ibn-qais | title | صحابي | السير 4/309 |
| tulayhah-ibn-khuwaylid | placeOfDeathArabic | نَهَاوَنْدَ | السير 4/317 |
| tulayhah-ibn-khuwaylid | title | صحابي | السير 4/317 |
| ubaydah-ibn-al-harith | title | صحابي | السير 4/256 |
| ukkashah-ibn-mihsan | tribalAffiliation | الأَسَدِيُّ، حَلِيْفُ قُرَيْشٍ | السير 4/307 |
| ukkashah-ibn-mihsan | title | صحابي | السير 4/307 |
| umayr-ibn-saad-al-ansari | title | صحابي | السير 5/104 |
| umayr-ibn-saad-al-ansari | tie FATHER | abd-al-rahman-ibn-umayr-ibn-saad | السير 5/105 |
| umm-ayman | title | صحابي | السير 5/223؛ السير 5/224؛ السير 5/226 |
| umm-shareek | tribalAffiliation | النجارية | السير 2/255 |
| umm-shareek | title | صحابي | السير 2/256 |
| umm-shareek | virtue | عن قتادة: أن النبي صلى الله عليه وسلم قال: إني أحب أن أتزوج في الأنصار، ثم إني أكره غيرتهن… | السير 2/256 |
| usayd-ibn-al-hudayr | tribalAffiliation | الأَنْصَارِيُّ، الأَوْسِيُّ، الأَشْهَلِيُّ | السير 4/340؛ السير 4/341 |
| usayd-ibn-al-hudayr | title | صحابي | السير 4/341 |
| utbah-ibn-ghazwan | tribalAffiliation | المَازنِيُّ، حَلِيْفُ بَنِي عَبْدِ شَمْسٍ | السير 4/304 |
| utbah-ibn-ghazwan | title | صحابي | السير 4/304؛ السير 4/305 |
| uthman-ibn-mazun | tie BROTHER | qudamah-ibn-mazun | السير 1/158 |
| yazid-ibn-abi-sufyan | tribalAffiliation | الأُمَوِيُّ | السير 4/328 |
| yazid-ibn-abi-sufyan | title | صحابي | السير 4/329 |
| zaid-ibn-al-khattab | title | صحابي | السير 4/298 |
| zaid-ibn-al-khattab | tie PACT_BROTHER | maan-ibn-adi | السير 4/298 |
| zaid-ibn-harithah | placeOfDeathArabic | مُؤْتَةَ | السير 4/229 |
| zaynab-bint-khuzaymah | deathYearHijri | 4 AH | السير السيرة 1/465 |
| zaynab-bint-khuzaymah | placeOfDeathArabic | البَقِيْع | السير السيرة 1/465 |
| zaynab-bint-khuzaymah | title | أم المساكين | السير السيرة 1/390 |
| zaynab-bint-muhammad | title | صحابي | السير 5/246 |

## Cited values, no page (50)

| person | kind | catalog value | where | 
|---|---|---|---|
| abd-al-muttalib-ibn-hashim | tie SON | hashim-ibn-abd-manaf | السير السيرة 1/29 |
| abd-manaf-ibn-qusay | tie SON | qusay-ibn-kilab | السير السيرة 1/29 |
| abdullah-ibn-abd-al-muttalib | tie SON | abd-al-muttalib-ibn-hashim | السير السيرة 1/29 |
| abdullah-ibn-imad-al-hadrami | tie FATHER | al-ala-ibn-al-hadrami | السير 4/262 |
| adnan | tie FATHER | maad-ibn-adnan | السير السيرة 1/29 |
| al-awwam-ibn-khuwaylid | tie HUSBAND | safiyyah-bint-abd-al-muttalib | السير 5/270 |
| al-harith-ibn-abi-dirar-al-mustaliqi | tie FATHER | juwayriyah-bint-al-harith | السير 5/261 |
| al-muhajir-ibn-abi-umayyah-al-makhzumi | tie HUSBAND | asma-bint-al-numan-al-kindiyyah | السير 2/260 |
| al-rabi-ibn-amr | tie SON | amr-ibn-abi-zuhayr | السير 4/318 |
| amina-bint-wahb | tie DAUGHTER | wahb-ibn-abd-manaf-al-zuhri | السير السيرة 1/32 |
| amr-ibn-umayr-al-lakhmi | tie SON | umayr-ibn-salamah-al-lakhmi | السير 5/43 |
| an-nadr-ibn-kinanah | tie SON | kinanah-ibn-khuzayma | السير السيرة 1/29 |
| anas-ibn-an-nadr | virtue | قال يوم أحد: إني لأجد ريح الجنة دون أحد، فقاتل حتى قتل، ووجد به بضع وثمانون جراحة، فما عرف… | السير السيرة 1/407 |
| asma-ibn-al-salt-al-sulami | tie FATHER | sanaa-bint-asma-al-sulami | السير 5/256 |
| dimad-al-azdi | virtue | قال: لقد سمعت قول الكهنة والسحرة والشعراء، فما سمعت مثل هؤلاء الكلمات، ولقد بلغن قاموس الب… | السير السيرة 1/158 |
| fahar-ibn-malik | tie SON | malik-ibn-an-nadr | السير السيرة 1/29 |
| farwah-bint-abi-quhafah | tie WIFE | al-ashath-ibn-qais | السير 5/39 |
| ghalib-ibn-fahar | tie SON | fahar-ibn-malik | السير السيرة 1/29 |
| hakim-abu-khawlah | tie FATHER | khawlah-bint-hakim | السير 5/260 |
| hanzalah-ibn-abi-amir | virtue | خرج جنبا حين سمع الهيعة فقتل يوم أحد، فقال صلى الله عليه وسلم: (إن صاحبكم لتغسله الملائكة)… | السير السيرة 1/411 |
| hashim-ibn-abd-manaf | tie SON | abd-manaf-ibn-qusay | السير السيرة 1/29 |
| huyayy-ibn-akhtab | fullName | حُيَيِّ بنِ أَخْطَبَ بنِ سَعْيَةَ | السير 2/231 |
| huyayy-ibn-akhtab | tie FATHER | safiyyah-bint-huyayy | السير 2/231 |
| ilias-ibn-mudar | tie SON | mudar-ibn-nizar | السير السيرة 1/29 |
| jamilah-bint-abd-allah-ibn-abi | fullName | جَمِيْلَةَ بِنْتِ عَبْدِ اللهِ بنِ أُبَيِّ ابْنِ سَلُوْلٍ | السير 4/309 |
| jamilah-bint-abd-allah-ibn-abi | tie DAUGHTER | abdullah-ibn-ubayy | السير 4/309 |
| jamilah-bint-abd-allah-ibn-abi | tie WIFE | thabit-ibn-qais | السير 4/309 |
| kaab-ibn-luay | tie SON | luay-ibn-ghalib | السير السيرة 1/29 |
| khuzayma-ibn-mudrika | tie SON | mudrika-ibn-ilias | السير السيرة 1/29 |
| kilab-ibn-murrah | tie SON | murrah-ibn-kaab | السير السيرة 1/29 |
| kinanah-ibn-abi-al-huqayq | fullName | كِنَانَةُ بن أَبِي الحُقَيْقِ | السير 2/231 |
| kinanah-ibn-abi-al-huqayq | tie HUSBAND | safiyyah-bint-huyayy | السير 2/231 |
| kinanah-ibn-khuzayma | tie SON | khuzayma-ibn-mudrika | السير السيرة 1/29 |
| luay-ibn-ghalib | tie SON | ghalib-ibn-fahar | السير السيرة 1/29 |
| maad-ibn-adnan | tie SON | adnan | السير السيرة 1/29 |
| malik-ibn-an-nadr | tie SON | an-nadr-ibn-kinanah | السير السيرة 1/29 |
| mihja-mawla-umar | virtue | أول قتيل في سبيل الله، رمي بسهم يوم بدر. | السير السيرة 1/307؛ السير السيرة 1/313؛ السير السيرة 1/314 |
| mudar-ibn-nizar | tie SON | nizar-ibn-maad | السير السيرة 1/29 |
| mudrika-ibn-ilias | tie SON | ilias-ibn-mudar | السير السيرة 1/29 |
| murrah-ibn-kaab | tie SON | kaab-ibn-luay | السير السيرة 1/29 |
| nizar-ibn-maad | tie SON | maad-ibn-adnan | السير السيرة 1/29 |
| qais-ibn-muadikarib-al-kindi | tie FATHER | al-ashath-ibn-qais | السير 5/37 |
| qusay-ibn-kilab | tie SON | kilab-ibn-murrah | السير السيرة 1/29 |
| sallam-ibn-abi-al-huqayq | fullName | سَلاَمُ بنُ أَبِي الحُقَيْقِ | السير 2/231 |
| sallam-ibn-abi-al-huqayq | tie HUSBAND | safiyyah-bint-huyayy | السير 2/231 |
| sumayyah-bint-khayyat | virtue | كانت أول شهيد في الإسلام، طعنها أبو جهل بحربة. | السير السيرة 1/176 |
| umayr-ibn-al-humam | virtue | قال حين سمع: (قوموا إلى جنة عرضها السموات والأرض) : بخ بخ! ثم ألقى تمرات كانت معه وقاتل حت… | السير السيرة 1/334؛ السير السيرة 1/335؛ السير السيرة 1/314 |
| waraqah-ibn-nawfal | tie PATERNAL_COUSIN | khadijah-bint-khuwaylid | السير السيرة 1/106 |
| waraqah-ibn-nawfal | virtue | تنصر وقرأ الكتب، وقال للنبي صلى الله عليه وسلم: (هذا الناموس الذي أنزل على موسى، يا ليتني … | السير السيرة 1/96 |
| zayd-ibn-amr-ibn-nufayl | virtue | قال قائما مسندا ظهره إلى الكعبة: يا معشر قريش، والله ما منكم أحد على دين إبراهيم غيري. وكا… | السير السيرة 1/77؛ السير السيرة 1/76 |

## The other naqibs of al-Aqabah (Siyar, al-Sira 1/252)

Four people carry the title «أحد النقباء ليلة العقبة» today: Asad ibn Zurarah, al-Bara' ibn Ma'rur, Sa'd ibn Khaythamah, Sa'd ibn Ubadah. The same page names the twelve by clan, so the others can take the title from it: Abdullah ibn Amr ibn Haram, al-Mundhir ibn Amr, Rafi' ibn Malik, Abdullah ibn Rawahah, Sa'd ibn al-Rabi', Ubadah ibn al-Samit (the page adds «وبعضهم جعل بدل عبادة بن الصامت خارجة بن زيد»), Usayd ibn Hudayr, Abu al-Haytham ibn al-Tayyihan. Page 1/254 adds that Ibn Ishaq counted Rifa'ah ibn Abd al-Mundhir in place of Abu al-Haytham. The dispute stays attributed, as the page gives it.

Six of them now carry the title from Ka'b ibn Malik's list (PR #1551): Abdullah ibn Amr ibn Haram, al-Mundhir ibn Amr, Rafi' ibn Malik, Abdullah ibn Rawahah, Sa'd ibn al-Rabi', Usayd ibn Hudayr. Ubadah ibn al-Samit and Abu al-Haytham wait for the owner's choice on how a disputed title shows.

## The ten cited titles other than «صحابي», read on 2026-12-12

- Already in the model under another kind, from the person's own entry: «ذات النطاقين» (Asma', laqab, 5/52 entry), «أم المساكين» (Zaynab bint Khuzaymah, laqab), «أسد الله» (Hamzah, laqab, 4/172), «أول رامي» (Sa'd, virtue «وَإِنِّي لأَوَّلُ المُسْلِمِيْنَ رَمَى المُشْرِكِيْنَ بِسَهْمٍ»). Abu Bakr's «السابقون» is covered by his virtue «أول من آمن من الرجال».
- Not said by the book as a title: «المصطفى» (السيرة 1/32 is the hadith «واصطفاني من بني هاشم») and «السابقون» for the Prophet ﷺ (السيرة 1/112 counts eight who first followed him).
- «سيد الشهداء» (Hamzah, 4/173): both reports are marfu' hadiths; al-Dhahabi says of the second «هذا غريب», the first is from al-Hakim's Mustadrak with no grade from him. Left out until a named grade says it is sound.
- «القرينان» (Abu Bakr and Talhah, السيرة 1/113): only at the end of al-Waqidi's report from Talhah. Left out until the owner says whether a nickname resting on al-Waqidi alone is shown.

## Children shown as «ولده» without son or daughter (111 ties)

The book says «أولاد» or names the child with no word for sex. Each needs «ابن» or «بنت» from a named source.

| parent | child |
|---|---|
| abu-umamah-ibn-sahl | muhammad-ibn-abi-umamah-ibn-sahl (محمد) |
| abu-umamah-ibn-sahl | sahl-ibn-abi-umamah-ibn-sahl (سهل) |
| abu-bakrah-al-thaqafi | rawwad-ibn-abi-bakrah (رواد) |
| abu-bakrah-al-thaqafi | kaysah-bint-abi-bakrah (كيسة) |
| abu-salamah | durrah-bint-abi-salamah (درة) |
| arwa-bint-abd-al-muttalib | tulayb-ibn-umayr (طليب) |
| arwa-bint-abd-al-muttalib | fatimah-bint-artah (فاطمة) |
| asma-bint-umays | yahya-ibn-ali (يحيى) |
| asma-bint-umays | awn-ibn-ali (عون) |
| al-husayn-ibn-ali | ali-al-akbar-ibn-al-husayn (علي الأكبر) |
| al-husayn-ibn-ali | ali-ibn-al-husayn (علي زين العابدين) |
| al-husayn-ibn-ali | jafar-ibn-al-husayn (جعفر) |
| al-husayn-ibn-ali | abdullah-ibn-al-husayn (عبد الله) |
| az-zubayr-ibn-al-awwam | khalid-ibn-az-zubayr (خالد) |
| at-tufayl-ibn-amr-ad-dawsi | amr-ibn-at-tufayl (عمرو) |
| al-miswar-ibn-makhramah | abd-al-rahman-ibn-al-miswar (عبد الرحمن) |
| al-miqdad-ibn-amr | abdullah-ibn-al-miqdad (عبد الله) |
| al-miqdad-ibn-amr | karimah-bint-al-miqdad (كريمة) |
| umm-ayman | ayman-ibn-ubayd (أيمن) |
| umm-khalid-bint-khalid | khalid-ibn-az-zubayr (خالد) |
| umm-salamah | durrah-bint-abi-salamah (درة) |
| umm-kulthum-bint-uqbah | ibrahim-ibn-abd-al-rahman-ibn-awf (إبراهيم) |
| umm-kulthum-bint-uqbah | humayd-ibn-abd-al-rahman-ibn-awf (حميد) |
| umm-kulthum-bint-ali | ruqayyah-bint-umar (رقية) |
| umm-hani-bint-abi-talib | jadah-ibn-hubayrah (جعدة) |
| umm-hani-bint-abi-talib | hani-ibn-hubayrah (هانئ) |
| umm-hani-bint-abi-talib | yusuf-ibn-hubayrah (يوسف) |
| umaymah-bint-abd-al-muttalib | hamnah-bint-jahsh (حمنة) |
| anas-ibn-malik | umaynah-bint-anas (أمينة) |
| jabir-ibn-samurah | khalid-ibn-jabir-ibn-samurah (خالد) |
| jabir-ibn-samurah | talhah-ibn-jabir-ibn-samurah (طلحة) |
| jabir-ibn-samurah | salim-ibn-jabir-ibn-samurah (سالم) |
| jabr-ibn-atik | atik-ibn-jabr (عتيك) |
| jabr-ibn-atik | abdullah-ibn-jabr (عبد الله) |
| jubair-ibn-mutim | muhammad-ibn-jubair-ibn-mutim (محمد) |
| jubair-ibn-mutim | nafi-ibn-jubair-ibn-mutim (نافع) |
| jarir-ibn-abdullah | al-mundhir-ibn-jarir (المنذر) |
| jarir-ibn-abdullah | ubaydullah-ibn-jarir (عبيد الله) |
| jarir-ibn-abdullah | ibrahim-ibn-jarir (إبراهيم) |
| jarir-ibn-abdullah | ayyub-ibn-jarir (أيوب) |
| hatib-ibn-abi-baltaah | abd-al-rahman-ibn-hatib (عبد الرحمن) |
| hujr-ibn-adi | ubaydullah-ibn-hujr-ibn-adi (عبيد الله) |
| hujr-ibn-adi | abd-al-rahman-ibn-hujr-ibn-adi (عبد الرحمن) |
| hakim-ibn-hizam | khalid-ibn-hakim-ibn-hizam (خالد) |
| hakim-ibn-hizam | hizam-ibn-hakim-ibn-hizam (حزام) |
| hakim-ibn-hizam | abdullah-ibn-hakim-ibn-hizam (عبد الله) |
| hakim-ibn-hizam | yahya-ibn-hakim-ibn-hizam (يحيى) |
| khubayb-ibn-yasaf | abd-al-rahman-ibn-khubayb-ibn-yasaf (عبد الرحمن) |
| khubayb-ibn-yasaf | unaysah-bint-khubayb-ibn-yasaf (أنيسة) |
| khadijah-bint-khuwaylid | al-tayyib-ibn-muhammad (الطيب) |
| khadijah-bint-khuwaylid | al-tahir-ibn-muhammad (الطاهر) |
| ruqayyah-bint-muhammad | abdullah-ibn-uthman-ibn-affan (عبد الله) |
| said-ibn-al-as-ibn-said | yahya-ibn-said-ibn-al-as (يحيى) |
| safinah | umar-ibn-safinah (عمر) |
| safinah | abd-al-rahman-ibn-safinah (عبد الرحمن) |
| dubaah-bint-al-zubayr-ibn-abd-al-muttalib | abdullah-ibn-al-miqdad (عبد الله) |
| dubaah-bint-al-zubayr-ibn-abd-al-muttalib | karimah-bint-al-miqdad (كريمة) |
| talhah-ibn-ubaydullah | muhammad-ibn-talhah (محمد السجاد) |
| abdur-rahman-ibn-awf | ibrahim-ibn-abd-al-rahman-ibn-awf (إبراهيم) |
| abdur-rahman-ibn-awf | humayd-ibn-abd-al-rahman-ibn-awf (حميد) |
| abdullah-ibn-az-zubayr | amir-ibn-abdullah-ibn-az-zubayr (عامر) |
| abdullah-ibn-az-zubayr | abbad-ibn-abdullah-ibn-az-zubayr (عباد) |
| abdullah-ibn-jaafar | ismail-ibn-abdullah-ibn-jaafar (إسماعيل) |
| abdullah-ibn-jaafar | ishaq-ibn-abdullah-ibn-jaafar (إسحاق) |
| abdullah-ibn-jaafar | muawiyah-ibn-abdullah-ibn-jaafar (معاوية) |
| abdullah-ibn-amir | abd-al-rahman-ibn-abdullah-ibn-amir (عبد الرحمن) |
| abdullah-ibn-abbas | al-abbas-ibn-abdullah-ibn-abbas (العباس) |
| abdullah-ibn-abbas | ali-ibn-abdullah-ibn-abbas (علي) |
| abdullah-ibn-abbas | al-fadl-ibn-abdullah-ibn-abbas (الفضل) |
| abdullah-ibn-abbas | muhammad-ibn-abdullah-ibn-abbas (محمد) |
| abdullah-ibn-abbas | ubaydullah-ibn-abdullah-ibn-abbas (عبيد الله) |
| abd-al-muttalib-ibn-rabiah | muhammad-ibn-abd-al-muttalib-ibn-rabiah (محمد) |
| utbah-ibn-abd-as-sulami | yahya-ibn-utbah-ibn-abd (يحيى) |
| uthman-ibn-hunayf | abdullah-ibn-uthman-ibn-hunayf (عبد الله) |
| uthman-ibn-hunayf | harithah-ibn-uthman-ibn-hunayf (حارثة) |
| uthman-ibn-hunayf | al-bara-ibn-uthman-ibn-hunayf (البراء) |
| uthman-ibn-hunayf | muhammad-ibn-uthman-ibn-hunayf (محمد) |
| uthman-ibn-affan | abdullah-ibn-uthman-ibn-affan (عبد الله) |
| aqil-ibn-abi-talib | muslim-ibn-aqil (مسلم) |
| aqil-ibn-abi-talib | yazid-ibn-aqil (يزيد) |
| aqil-ibn-abi-talib | saeed-ibn-aqil (سعيد) |
| aqil-ibn-abi-talib | jaafar-ibn-aqil (جعفر) |
| aqil-ibn-abi-talib | muhammad-ibn-aqil (محمد) |
| aqil-ibn-abi-talib | abd-al-rahman-ibn-aqil (عبد الرحمن) |
| aqil-ibn-abi-talib | abdullah-ibn-aqil (عبد الله) |
| ali-ibn-abi-talib | yahya-ibn-ali (يحيى) |
| ali-ibn-abi-talib | awn-ibn-ali (عون) |
| umar-ibn-al-khattab | abd-al-rahman-ibn-umar (عبد الرحمن) |
| umar-ibn-al-khattab | ubaydullah-ibn-umar (عبيد الله) |
| umar-ibn-al-khattab | fatimah-bint-umar (فاطمة) |
| umar-ibn-al-khattab | asim-ibn-umar (عاصم) |
| umar-ibn-al-khattab | ruqayyah-bint-umar (رقية) |
| amr-ibn-umayyah-al-damri | jafar-ibn-amr-ibn-umayyah (جعفر) |
| amr-ibn-umayyah-al-damri | abdullah-ibn-amr-ibn-umayyah (عبد الله) |
| amr-ibn-hurayth | abdullah-ibn-amr-ibn-hurayth (عبد الله) |
| amr-ibn-hurayth | jaafar-ibn-amr-ibn-hurayth (جعفر) |
| amr-ibn-hurayth | yahya-ibn-amr-ibn-hurayth (يحيى) |
| amr-ibn-hurayth | khalid-ibn-amr-ibn-hurayth (خالد) |
| amr-ibn-hurayth | said-ibn-amr-ibn-hurayth (سعيد) |
| amr-ibn-hurayth | mughirah-ibn-amr-ibn-hurayth (مغيرة) |
| amr-ibn-hurayth | uthman-ibn-amr-ibn-hurayth (عثمان) |
| amr-ibn-hurayth | hurayth-ibn-amr-ibn-hurayth (حريث) |
| ghudayf-ibn-al-harith | abd-al-rahman-ibn-ghudayf (عبد الرحمن) |
| fatimah-bint-muhammad | muhsin-ibn-ali (محسن) |
| prophet-muhammad | al-tayyib-ibn-muhammad (الطيب) |
| prophet-muhammad | al-tahir-ibn-muhammad (الطاهر) |
| mabad-ibn-al-abbas | abdullah-ibn-mabad-ibn-al-abbas (عبد الله) |
| mabad-ibn-al-abbas | abbas-ibn-mabad-ibn-al-abbas (عباس) |
| mabad-ibn-al-abbas | maymunah-bint-mabad-ibn-al-abbas (ميمونة) |
| wail-ibn-hujr | alqamah-ibn-wail (علقمة) |
| wail-ibn-hujr | abd-al-jabbar-ibn-wail (عبد الجبار) |
