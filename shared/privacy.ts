import type { Bi } from './sources';

export const CONTACT_EMAIL = 'namaq.namariq@gmail.com';

export const PRIVACY_TITLE: Bi = { ar: 'سياسة الخصوصية لتطبيق نمق', en: 'Privacy policy of the Namaq app' };

export const PRIVACY_UPDATED: Bi = { ar: 'آخر تحديث: ٣١ ديسمبر ٢٠٢٦', en: 'Last updated: 31 December 2026' };

export type PrivacySection = { title: Bi; body: Bi; points?: Bi[]; link?: { url: string; label: Bi } };

export const PRIVACY: PrivacySection[] = [
  {
    title: { ar: 'باختصار', en: 'In short' },
    body: {
      ar: 'ليس في نمق حسابات ولا إعلانات ولا تتبّع. ما تحفظه وتكتبه فيه يبقى على جهازك. ولا نحتفظ بشيء عنك خارج جهازك إلا في ثلاث حالات: رقم عشوائي لنسختك من التطبيق مع طلب التحديث، وما ترسله في الاختبار الجماعي إن دخلته، ورسالتك وعنوان بريدك إن راسلتنا.',
      en: 'Namaq has no accounts, no ads and no tracking. What you save and write in it stays on your device. We keep something about you outside your device in three cases only: a random number for your copy of the app, sent when it checks for an update, what you send in a group quiz if you join one, and your message and email address if you write to us.',
    },
  },
  {
    title: { ar: 'ما يبقى على جهازك', en: 'What stays on your device' },
    body: {
      ar: 'إعداداتك، والمحفوظات، وتأملاتك، وما تحفظه من القرآن وما نسيته منه، وموضع قراءتك، واهتماماتك، واسمك في الاختبار الجماعي، والكتب والتلاوات التي تنزّلها. لا يرسلها التطبيق إلينا، وتُمحى إذا حذفته. وإن كنت تنسخ جهازك احتياطيًا، في iCloud مثلًا، فقد تدخل في نسختك.',
      en: 'Your settings, bookmarks, reflections, the parts of the Quran you have memorised or forgotten, your reading place, your interests, your group quiz name, and the books and recitations you download. The app does not send them to us, and deleting the app deletes them. If you back up your device, to iCloud for example, they may be part of your backup.',
    },
  },
  {
    title: { ar: 'الأذونات', en: 'Permissions' },
    body: {
      ar: 'يطلب التطبيق كل إذن عند الحاجة إليه، ويعمل باقي التطبيق إن رفضت. ولك أن تسحب الإذن متى شئت من إعدادات جهازك.',
      en: 'The app asks for each permission when it is needed, and the rest of the app works if you refuse. You can withdraw a permission at any time in your device settings.',
    },
    points: [
      {
        ar: 'الموقع والبوصلة: لمواقيت الصلاة واتجاه القبلة. يُحسب ذلك على جهازك، ويُحفظ الموقع عليه مقرّبًا إلى نحو كيلومتر، ولا يُرسل إلينا ولا إلى غيرنا.',
        en: 'Location and compass: for prayer times and the qibla. Both are worked out on your device. It keeps the location rounded to about a kilometre and does not send it to us or anyone else.',
      },
      {
        ar: 'الميكروفون: للتسميع بالصوت. تُحلَّل تلاوتك على جهازك لحظة سماعها، ولا تُسجَّل ولا تُرسل.',
        en: 'Microphone: for reciting by voice. Your recitation is analysed on your device as it is heard. It is not recorded and not sent.',
      },
      {
        ar: 'الصور: لحفظ صورة أو مقطع تطلب حفظه. التطبيق يضيف إلى مكتبتك ولا يقرأ صورك.',
        en: 'Photos: to save an image or a video when you ask for it. The app adds to your library and does not read your photos.',
      },
      {
        ar: 'التنبيهات: للأذان وتذكير الأذكار. يجدولها جهازك، ولا تأتي من خادم.',
        en: 'Notifications: for the adhan and adhkar reminders. Your device schedules them, and no server sends them.',
      },
    ],
  },
  {
    title: { ar: 'متى يتصل التطبيق بالإنترنت', en: 'When the app uses the internet' },
    body: {
      ar: 'يصل عنوان الإنترنت (IP) لجهازك إلى كل خادم يتصل به التطبيق، كما في أي اتصال. وهذه هي الحالات كلها:',
      en: 'Every server the app contacts receives your device’s IP address, as with any connection. These are all the cases:',
    },
    points: [
      {
        ar: 'التحديثات: عند فتح التطبيق يسأل خدمة Expo عن تحديث، ويرسل رقمًا عشوائيًا يميّز نسختك من التطبيق ولا يدل على شخصك، ورقم الإصدار ونوع النظام، وأرقام التحديثات التي فشلت، ونص العطل إن كان التطبيق قد تعطّل عند فتحه. نستعمل ذلك لإيصال التحديثات ومعرفة هل نجحت.',
        en: 'Updates: when it opens, the app asks the Expo service for an update. It sends a random number that marks your copy of the app and does not identify you, the version and system type, the ids of updates that failed, and the error text if the app failed to open before. We use this to deliver updates and to know whether they worked.',
      },
      {
        ar: 'الاختبار الجماعي: يرسل إلى خادم نمق على Cloudflare الاسم الذي تكتبه، ورقمًا عشوائيًا للاعب، وإجاباتك. نستعمل ذلك لإدارة الجولة وحدها. ويرى المشاركون معك اسمك ونتيجتك. ولك أن تكتب أي اسم تختاره.',
        en: 'Group quiz: the app sends the name you type, a random player number and your answers to Namaq’s server on Cloudflare. We use them only to run the game. The people playing with you see your name and score. You can type any name you like.',
      },
      {
        ar: 'التلاوات: يأتي الصوت من verses.quran.com وquranicaudio.com. وإذا نزّلت تلاوة سأل التطبيق خادم نمق على Cloudflare عن قائمة ملفات القارئ. ولا يُرسل إلا ما يلزم لمعرفة الملف المطلوب.',
        en: 'Recitations: the audio comes from verses.quran.com and quranicaudio.com. When you download a recitation, the app asks Namaq’s server on Cloudflare for that reciter’s list of files. It sends only what is needed to name the file it wants.',
      },
      {
        ar: 'الكتب: تُنزَّل من خادم نمق على Cloudflare حين تطلبها.',
        en: 'Books: they are downloaded from Namaq’s server on Cloudflare when you ask for them.',
      },
      {
        ar: 'التسميع بالصوت: يُنزَّل ملف التعرّف على التلاوة مرة واحدة من Hugging Face، ثم يعمل على جهازك.',
        en: 'Reciting by voice: the file that recognises recitation is downloaded once from Hugging Face, then runs on your device.',
      },
      {
        ar: 'الروابط والمشاركة: الرابط الخارجي يفتح في متصفحك. وما تشاركه يذهب إلى من تختاره من قائمة المشاركة في جهازك.',
        en: 'Links and sharing: an outside link opens in your browser. What you share goes to whoever you choose in your device’s share menu.',
      },
    ],
  },
  {
    title: { ar: 'من يعالج البيانات معنا', en: 'Who handles data for us' },
    body: {
      ar: 'تعالج Expo بيانات التحديث، وتعالج Cloudflare بيانات الاختبار الجماعي، نيابةً عنا. وكلتاهما ملزمة بشروط عقدها معنا بأن تحميها حمايةً لا تقل عما في هذه السياسة. وقد تستعمل Expo أرقامًا مجمّعة لا تدل على أحد لتحسين خدماتها. وإذا راسلتنا حُفظت رسالتك في بريدنا على Gmail بحسب سياسة Google. ولا نشارك بيانات مع معلنين ولا مع وسطاء بيانات.',
      en: 'Expo handles the update data and Cloudflare handles the group quiz data, on our behalf. Each is bound by the terms of its contract with us to protect it at least as well as this policy does. Expo may use combined figures that identify no one to improve its services. If you write to us, your message is kept in our Gmail mailbox under Google’s policy. We share no data with advertisers or data brokers.',
    },
  },
  {
    title: { ar: 'مدة الحفظ والحذف', en: 'How long data is kept, and deleting it' },
    body: {
      ar: 'تُمحى جولة الاختبار الجماعي من الخادم، بما فيها من أسماء وإجابات، بعد ساعتين من آخر حركة فيها. وتحتفظ Expo برقم نسختك مع سجل طلبات التحديث بحسب سياستها، وتمحو نص العطل بعد ثلاثة أيام. ونستعمل رسالتك وعنوان بريدك للرد عليك وحده، ونحذفهما إذا طلبت. وإذا حذفت التطبيق مُحي ما على جهازك وتوقف الإرسال. ولطلب حذف بياناتك أو السؤال عنها تواصل معنا كما في القسم التالي.',
      en: 'A group quiz is deleted from the server, with its names and answers, two hours after the last activity in it. Expo keeps your copy’s number with its update request records under its own policy, and deletes the error text after three days. We use your message and email address only to answer you, and delete them if you ask. Deleting the app deletes what is on your device and stops the sending. To ask for your data to be deleted, or to ask about it, contact us as the next section says.',
    },
  },
  {
    title: { ar: 'اتصل بنا', en: 'Contact us' },
    body: {
      ar: 'لأي سؤال عن هذه السياسة أو عن بياناتك، راسلنا على هذا البريد.',
      en: 'For any question about this policy or your data, write to us at this address.',
    },
    link: { url: `mailto:${CONTACT_EMAIL}`, label: { ar: CONTACT_EMAIL, en: CONTACT_EMAIL } },
  },
  {
    title: { ar: 'تغيير هذه السياسة', en: 'Changes to this policy' },
    body: {
      ar: 'إذا تغيّر ما يحفظه التطبيق أو يرسله، حدّثنا هذه الصفحة وتاريخها مع التغيير نفسه.',
      en: 'If what the app keeps or sends changes, we update this page and its date in the same change.',
    },
  },
];
