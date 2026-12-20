Deck.slots.act1 = function (B) {
  const scenes = [
  [
    "اسم المشروع · مُتَّكَأ",
    [
      {
        headline: "مُتَّكَأ · Muttaka",
        accent: "استأجر مكتبك في أي مكان في السعودية",
        lead: "منصة سعودية بنموذج B2B2C تجمع مساحات العمل المشتركة في مدن المملكة داخل حساب واحد.",
        points: [
          ["مفتاح واحد (Universal Pass)", "اشتراك يتيح التنقل بين المساحات الشريكة دون عقد مع كل مزوّد."],
          ["مرونة للأفراد والشركات", "مكتب باليوم أو الشهر أو السنة، وقاعات ومسارح بجلسات زمنية."],
          ["تجربة متكاملة للطرفين", "العميل يحجز ويدخل برمز QR، والشريك يدير فروعه وإيراداته."]
        ],
        form: 1,
        en: "Welcome everyone. Muttaka (Coworking Pass), by Wadi Makkah Company for Technology, is a Saudi B2B2C workspace platform. One account connects individuals and companies to partner workspaces across the Kingdom. Three ideas define it: the Universal Pass that works across the whole network, flexible daily, monthly and yearly bookings plus timed meeting-room sessions, and one platform that serves both the customer and the space operator.",
        ar: "مرحباً بكم. نقدّم لكم مشروع مُتَّكَأ (Coworking Pass) من شركة وادي مكة للتقنية: منصة سعودية بنموذج B2B2C تربط الأفراد والشركات بمساحات العمل الشريكة في مدن المملكة من خلال حساب واحد. تقوم الفكرة على ثلاثة محاور: عضوية Universal Pass التي تفتح الشبكة كاملة، ومرونة الحجز اليومي والشهري والسنوي وجلسات القاعات، ومنصة واحدة تخدم العميل والشريك معاً."
      }
    ]
  ],
  [
    "المشكلة",
    [
      {
        headline: "تقييد في مكان واحد",
        accent: "عقود طويلة واشتراكات منفصلة للعملاء والشركات",
        lead: "المستقل أو الفريق الذي يحتاج مكتباً لأسبوع يجد أمامه عقوداً طويلة والتزامات ثابتة.",
        points: [
          ["احتكار المزوّد الواحد (Vendor Lock-in)", "تغيير المدينة أو الحي يعني اشتراكاً جديداً."],
          ["تكاليف عالية على الشركات", "مكاتب دائمة وعدة مزوّدين وفواتير متفرقة."],
          ["تشتّت البحث والمقارنة", "لا دليل موحّد للتوافر والأسعار، والحجز يبدأ باتصال يدوي."]
        ],
        form: 2,
        en: "Start with the demand side. A freelancer or a team that needs a desk for a week or a room for one meeting runs into long leases and fixed commitments. Each brand sells its own membership, so moving to another city means buying another one. Companies pay for permanent offices or negotiate with several providers and receive scattered invoices. There is no single directory that shows live availability and prices, so teams call each venue manually.",
        ar: "نبدأ بجانب العميل. المستقل أو الفريق الذي يحتاج مكتباً لأسبوع أو قاعة لاجتماع واحد يصطدم بعقود طويلة والتزامات ثابتة. كل علامة تجارية تبيع اشتراكها الخاص، فالانتقال لمدينة أخرى يعني اشتراكاً جديداً. والشركات تتحمل تكلفة مكاتب دائمة أو تفاوض عدة مزوّدين بفواتير متفرقة. ولا يوجد دليل موحّد يعرض التوافر والأسعار لحظياً، فيتواصل الفريق يدوياً مع كل مساحة."
      },
      {
        headline: "مقاعد شاغرة بلا ظهور",
        accent: "انخفاض الإشغال خارج أوقات الذروة لملاك المساحات",
        lead: "مكاتب وقاعات مجهّزة تبقى فارغة ساعات طويلة لأنها لا تظهر لمن يبحث عنها.",
        points: [
          ["إيراد ضائع خارج الذروة", "كل ساعة فارغة إيراد لا يُعوَّض رغم وجود طلب قريب."],
          ["حجوزات يدوية غير متزامنة", "تأكيد بطيء واحتمال حجز مزدوج أو تضارب مواعيد."],
          ["غياب التحليلات والتسوية الآلية", "لا رؤية للإشغال والإيراد، والتسوية الشهرية يدوية."]
        ],
        form: 2,
        en: "Now the supply side. Operators already own fully equipped desks and meeting rooms, yet many hours of the day stay empty because the space is not visible to nearby customers at the moment they search. Every empty hour is revenue that cannot be recovered. Manual bookings over calls and messages are slow and risk double bookings and clashing room slots. Operators also lack a dashboard for real occupancy and revenue per section, which makes the monthly settlement a manual chore.",
        ar: "أما على جانب الشريك، فأصحاب المساحات يملكون مكاتب وقاعات مجهّزة، لكن ساعات كثيرة تبقى فارغة لأن المساحة غير ظاهرة للعميل القريب وقت بحثه. كل ساعة فارغة إيراد لا يُعوَّض. والحجز اليدوي عبر المكالمات والرسائل بطيء ويعرّض للحجز المزدوج وتضارب مواعيد القاعات. كما يفتقد المشغّل لوحة تعرض الإشغال والإيراد لكل قسم، فتصبح التسوية الشهرية عملاً يدوياً مرهقاً."
      }
    ]
  ]
];
  for (const [title, beats] of scenes) B.sequence(title, beats);
};
