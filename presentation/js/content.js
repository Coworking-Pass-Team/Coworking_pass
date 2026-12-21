/* Slide copy and speaker notes. SPEAKER_SCRIPT.md follows them click by click and keeps the detail that the slides leave to the speaker.
   beat: { scene, headline, accent, steps (short labels under the headline), flow (the steps run in order), chips, submeta,
   ar (Arabic notes), en (English notes) } */
window.DeckContent = {
  opening: {
    title: 'البداية',
    name: "شعار مُتَّكَأ ثلاثي الأبعاد",
    ar: 'افتتاحية هادئة بشعار مُتَّكَأ ثلاثي الأبعاد في منتصف الشاشة. عند الضغط للتقدم تدخل الكاميرا من باب الشعار، ويثبت الشعار في الزاوية العلوية اليمنى وتبدأ رحلة العرض.',
    en: 'Quiet opening featuring the 3D Muttaka emblem centered on stage. Pressing Next flies the camera through the emblem, docks the brand mark in the top-right header and begins the presentation.'
  },
  chapters: ['', 'اسم المشروع', 'المشكلة', 'الحل', 'دراسة السوق', 'تجربة المستخدم', 'التصاميم', 'جولة في المنصة', 'رابط المنصة', 'الفريق'],
  pages: [
    {
      title: "اسم المشروع · مُتَّكَأ",
      beats: [
        {
          scene: 'kingdom',
          headline: "مُتَّكَأ · Muttaka",
          accent: "استأجر مكتبك في أي مكان في السعودية",
          steps: ["مفتاح واحد (Universal Pass)", "مرونة للأفراد والشركات", "تجربة متكاملة للطرفين"],
          ar: "مرحباً بكم. نقدّم لكم مشروع مُتَّكَأ (Coworking Pass) من شركة وادي مكة للتقنية: منصة سعودية بنموذج B2B2C تربط الأفراد والشركات بمساحات العمل الشريكة في مدن المملكة من خلال حساب واحد. تقوم الفكرة على ثلاثة محاور: عضوية Universal Pass التي تفتح الشبكة كاملة، ومرونة الحجز اليومي والشهري والسنوي وجلسات القاعات، ومنصة واحدة تخدم العميل والشريك معاً.",
          en: "Welcome everyone. Muttaka (Coworking Pass), by Wadi Makkah Company for Technology, is a Saudi B2B2C workspace platform. One account connects individuals and companies to partner workspaces across the Kingdom. Three ideas define it: the Universal Pass that works across the whole network, flexible daily, monthly and yearly bookings plus timed meeting-room sessions, and one platform that serves both the customer and the space operator."
        }
      ]
    },
    {
      title: "المشكلة",
      beats: [
        {
          scene: 'lock',
          headline: "تقييد في مكان واحد",
          accent: "عقود طويلة واشتراكات منفصلة للعملاء والشركات",
          steps: ["احتكار المزوّد الواحد (Vendor Lock-in)", "تكاليف عالية على الشركات", "تشتّت البحث والمقارنة"],
          ar: "نبدأ بجانب العميل. المستقل أو الفريق الذي يحتاج مكتباً لأسبوع أو قاعة لاجتماع واحد يصطدم بعقود طويلة والتزامات ثابتة. كل علامة تجارية تبيع اشتراكها الخاص، فالانتقال لمدينة أخرى يعني اشتراكاً جديداً. والشركات تتحمل تكلفة مكاتب دائمة أو تفاوض عدة مزوّدين بفواتير متفرقة. ولا يوجد دليل موحّد يعرض التوافر والأسعار لحظياً، فيتواصل الفريق يدوياً مع كل مساحة.",
          en: "Start with the demand side. A freelancer or a team that needs a desk for a week or a room for one meeting runs into long leases and fixed commitments. Each brand sells its own membership, so moving to another city means buying another one. Companies pay for permanent offices or negotiate with several providers and receive scattered invoices. There is no single directory that shows live availability and prices, so teams call each venue manually."
        },
        {
          scene: 'office',
          headline: "مقاعد شاغرة بلا ظهور",
          accent: "انخفاض الإشغال خارج أوقات الذروة لملاك المساحات",
          steps: ["إيراد ضائع خارج الذروة", "حجوزات يدوية غير متزامنة", "غياب التحليلات والتسوية الآلية"],
          ar: "أما على جانب الشريك، فأصحاب المساحات يملكون مكاتب وقاعات مجهّزة، لكن ساعات كثيرة تبقى فارغة لأن المساحة غير ظاهرة للعميل القريب وقت بحثه. كل ساعة فارغة إيراد لا يُعوَّض. والحجز اليدوي عبر المكالمات والرسائل بطيء ويعرّض للحجز المزدوج وتضارب مواعيد القاعات. كما يفتقد المشغّل لوحة تعرض الإشغال والإيراد لكل قسم، فتصبح التسوية الشهرية عملاً يدوياً مرهقاً.",
          en: "Now the supply side. Operators already own fully equipped desks and meeting rooms, yet many hours of the day stay empty because the space is not visible to nearby customers at the moment they search. Every empty hour is revenue that cannot be recovered. Manual bookings over calls and messages are slow and risk double bookings and clashing room slots. Operators also lack a dashboard for real occupancy and revenue per section, which makes the monthly settlement a manual chore."
        }
      ]
    },
    {
      title: "الحل",
      beats: [
        {
          scene: 'pass',
          headline: "مفتاح واحد لكل المساحات",
          accent: "نموذج مزدوج: العضوية الشاملة والحجز المباشر",
          steps: ["العضوية الشاملة (Universal Pass)", "الحجز المباشر", "حسابات الشركات (B2B)"],
          ar: "يعالج مُتَّكَأ المشكلتين بنموذج مزدوج. العضوية الشاملة Universal Pass باقة يومية أو شهرية أو سنوية تفتح كل مساحات الشبكة وفق سياسة استخدام عادل. والحجز المباشر يغطي المكاتب المشتركة والخاصة باليوم أو الشهر أو السنة، والقاعات والمسارح بجلسات مدتها ساعتان مع السعر النهائي قبل الدفع. وللشركات باقتا Team Pass وBusiness Pass لوصول الفريق كاملاً، تديرهما الموارد البشرية من محفظة شركة واحدة.",
          en: "Muttaka answers both problems with a dual model. The Universal Pass is a daily, monthly or yearly membership that opens every partner space in the network under a fair-use policy. Direct booking covers shared or private desks by day, month or year, and meeting rooms and theaters in two-hour sessions with the final price shown before payment. For companies, Team Pass and Business Pass give a whole team shared access, managed by HR from one company wallet."
        },
        {
          scene: 'network',
          headline: "منظومة واحدة للطرفين",
          accent: "B2B → Muttaka → B2C بتزامن مالي وتشغيلي لحظي",
          steps: ["محفظة رقمية واسترداد فوري", "سعة وتوافر لحظي", "بوابة الشركاء وتسويات شهرية"],
          ar: "يتشارك الطرفان سجلاً واحداً متزامناً، فكل دفع أو حجز أو إلغاء يظهر للعميل والشريك في اللحظة نفسها. الخصم من المحفظة عملية ذرّية محمية تمنع الخصم المزدوج، والاسترداد المؤهَّل يعود للمحفظة فوراً. وكل حجز مؤكد يُنقص المتاح في صفحة العميل ولوحة الشريك معاً. أما بوابة الشريك فتشمل إدارة الفروع والأقسام ومتابعة الحجوزات والإشغال والتسوية الشهرية المنظّمة.",
          en: "Both sides share one synchronized record, so every payment, booking or cancellation shows up for the customer and the partner at the same moment. Wallet charges are atomic and protected by idempotency keys, so a retry never charges twice, and an eligible refund returns to the wallet instantly. Each confirmed booking reduces available seats and sessions on the customer page and the partner dashboard at once. The partner portal covers branches, sections, bookings, occupancy and an organized monthly settlement."
        }
      ]
    },
    {
      title: "دراسة السوق",
      beats: [
        {
          scene: 'market',
          headline: "سوق العمل المرن بالمملكة",
          accent: "توسّع العمل الهجين بدعم رؤية السعودية 2030",
          steps: ["مدن الإطلاق", "الأفراد والمستقلون (B2C)", "الشركات والفرق (B2B)"],
          ar: "يتجه سوق العمل السعودي بسرعة نحو العمل المرن والهجين، مع نمو الشركات الناشئة وروّاد الأعمال ضمن رؤية 2030، وهذا يولّد طلباً على مساحات جاهزة بلا التزامات طويلة. نبدأ في المدن الأعلى طلباً: الرياض وجدة ومكة والدمام، ونتوسع بإضافة الشركاء. شريحة الأفراد هم المستقلون والعاملون عن بُعد وروّاد الأعمال الذين يفضلون الدفع حسب الاستخدام، وشريحة الشركات هي المنشآت الصغيرة والمتوسطة والفرق الموزّعة التي تريد قاعات عند الطلب وفاتورة واحدة.",
          en: "The Saudi market is moving quickly toward flexible and hybrid work, with more startups and entrepreneurs in the main cities under Vision 2030. That creates demand for ready workspaces without long commitments. We launch in the highest-demand cities, Riyadh, Jeddah, Makkah and Dammam, and expand by onboarding partners. Our B2C segment is freelancers, remote workers and entrepreneurs who prefer pay-per-use. Our B2B segment is SMEs and distributed teams that need on-demand rooms and one clear invoice."
        },
        {
          scene: 'board',
          headline: "الميزة التنافسية ونموذج الإيراد",
          accent: "شبكة تجميعية متعددة مصادر الدخل",
          ar: "مُتَّكَأ منصة تجميعية لا تملك المساحات بل تربطها، والجدول على اليسار يوضح تفوقها على المزوّد التقليدي. يرتكز النموذج على ثلاث ركائز: الحجز المباشر المرن عبر شبكة الشركاء دون أعباء تشغيلية ثابتة، واشتراكات Universal Pass وباقات الساعات التي تحقق إيراداً متكرراً ومستداماً، والمحفظة الرقمية التي تمنح العميل استرداداً فورياً يعزز الثقة ويُبقي الرصيد جاهزاً لإعادة الحجز بسلاسة.",
          en: "Muttaka is an aggregator: it does not own spaces, it connects them. The comparison table on the left shows the advantage over a traditional single-site provider. Growth comes from three clean pillars: flexible direct bookings across partner venues without fixed lease overhead, recurring Universal Pass subscriptions and meeting-hour packs for individuals and companies, and an internal digital wallet with instant refunds that builds trust and keeps funds ready for seamless rebooking."
        }
      ]
    },
    {
      title: "تجربة المستخدم",
      beats: [
        {
          scene: 'phone',
          headline: "رحلة العميل في 4 خطوات",
          accent: "تجربة سريعة وواضحة من البحث حتى الدخول بـ QR",
          steps: ["بحث", "مقارنة", "حجز", "دخول QR"],
          flow: true,
          ar: "هذه رحلة العميل في أربع خطوات متسلسلة تطابق الشريط تحت العنوان: أولاً البحث حسب المدينة ونوع المساحة. ثانياً المقارنة بين المساحات والأقسام والمرافق ومؤشر السعة اللحظي. ثالثاً الحجز والدفع الفوري من المحفظة أو رصيد الباقة بالسعر النهائي الشامل. ورابعاً الدخول بتذكرة QR الرقمية عند الوصول مع كسب نقاط الولاء تلقائياً.",
          en: "Here is the customer journey in four clear steps, matching the strip under the headline: search, compare, book, and enter with QR. First, the customer searches by city and space type. Second, they compare venues, sections, amenities, prices and live capacity. Third, they pick the exact room and duration or two-hour session with an all-inclusive price and pay instantly from the wallet or pass balance. Fourth, a digital QR ticket is issued immediately for entry, and loyalty points are awarded automatically."
        },
        {
          scene: 'laptop',
          headline: "رحلة الشريك في 4 خطوات",
          accent: "بوابة متكاملة لإدارة الفروع والزوار والتسويات",
          steps: ["توثيق CR", "نشر المساحة", "مسح QR", "تسوية شهرية"],
          flow: true,
          ar: "وننتقل إلى رحلة الشريك في أربع خطوات واضحة: أولاً التسجيل والتوثيق بالسجل التجاري السعودي واعتماده من الإدارة. ثانياً نشر الأقسام بسعتها وأسعارها وساعات عملها بالعربية والإنجليزية. ثالثاً تأكيد وصول الزوار برمز QR ومتابعة الحجوزات ونسب الإشغال. ورابعاً استلام تسوية مالية شهرية منظّمة وواضحة.",
          en: "Now the partner journey in four matching steps. First, the operator registers with a Saudi Commercial Registration number and is approved by platform admins before listing. Second, they publish sections with capacity, pricing and hours in Arabic and English, visible immediately. Third, they verify visitor arrivals with QR tickets and monitor active bookings and occupancy. Fourth, they receive an organized, transparent monthly settlement."
        }
      ]
    },
    {
      title: "التصاميم",
      beats: [
        {
          scene: 'browser',
          headline: "الهوية البصرية وواجهة المنصة",
          accent: "ألوان مدروسة بعناية تعكس الثقة والمرونة والضيافة السعودية",
          steps: ["دلالات الألوان", "ثنائية اللغة", "بحث من الصفحة الرئيسية"],
          ar: "على اليسار واجهة الويب الحية بجانب نسخة الجوال. بُنيت الهوية البصرية على اختيار لوني مدروس: الكحلي العميق يعكس الثقة والموثوقية المؤسسية، والتركوازي يرمز للمرونة والتجدد وانسيابية البحث والحجز، والذهبي بلمسات محدودة يجسّد دفء الضيافة السعودية والتميّز ونقاط الولاء. مع خلفيات فاتحة مريحة للعين ودعم ثنائي اللغة أصيل بخط Tajawal وGeist، وكبسولة بحث فورية من الصفحة الرئيسية.",
          en: "On the left is the live web interface alongside the mobile view. Our visual identity is built on deliberate color psychology: deep navy conveys institutional trust and reliability, teal represents flexibility, renewal and smooth booking actions, and warm gold is used selectively to reflect Saudi hospitality, distinction and loyalty. Clean light surfaces rest the eye and highlight real workspace photography, paired with native bilingual RTL Arabic in Tajawal and English in Geist, plus a hero search capsule that jumps straight to results."
        },
        {
          scene: 'phones',
          headline: "شاشات التطبيق على الجوال",
          accent: "تجربة متجاوبة تغطي 4 مسارات أساسية للمستخدم",
          steps: ["الرئيسية", "المساحات", "الباقات", "الدعم"],
          flow: true,
          ar: "تغطي هذه الشاشات الأربع مسار العميل على الجوال بوضوح: أولاً الصفحة الرئيسية للبحث السريع. ثانياً تصفّح المساحات ببطاقات واضحة ومؤشر سعة لحظي. ثالثاً الباقات والمحفظة الرقمية للمقارنة الشفافة ومتابعة الرصيد والمعاملات. ورابعاً الدعم الفني المدمج لرفع التذاكر وطلبات الاسترداد ومتابعتها من الجوال مباشرة.",
          en: "These four mobile screens match the four steps under the headline. First, Home provides instant search and quick discovery. Second, Spaces displays clear cards with photos, amenities, price and live capacity. Third, Pricing and Wallet compare individual and corporate plans transparently and track every transaction. Fourth, Support lets the customer open a ticket or refund request and follow its status right from their phone."
        }
      ]
    },
    {
      title: "جولة في المنصة",
      beats: [
        {
          scene: 'film',
          headline: "جولة في المنصة",
          accent: "كيف تعمل العضوية الشاملة: اشتراك، حجز، ودخول بالرمز",
          ar: "قبل أن ندعوكم لتجربة المنصة بأنفسكم، نعرض جولة قصيرة مدتها 40 ثانية في الموقع الفعلي تلخّص فكرتنا الأساسية: العضوية الشاملة. يختار العميل باقته ويدفع من محفظته، ثم تنفتح له مساحات الشبكة في مدن المملكة، فيحجز مقعده بالباقة ويدخل بمسح رمز التذكرة. (اضغط التالي لتشغيل المقطع، ثم التالي مرة أخرى بعد انتهائه للانتقال إلى رمز المنصة.)",
          en: "Before we invite you to try the platform yourselves, here is a 40-second tour of the live site that sums up our core idea, the Universal Pass. A member picks a plan and pays from their wallet; the network's spaces across the Kingdom open up; they book a seat with the pass and get in by scanning their ticket's code. (Press Next to play the film, then Next again once it ends to move on to the platform's QR code.)"
        }
      ]
    },
    {
      title: "رابط المنصة",
      beats: [
        {
          scene: 'qr',
          headline: "جرّب المنصة مباشرة",
          accent: "امسح رمز QR لتصفّح مُتَّكَأ الآن من جوالك",
          steps: ["تطبيق ويب حيّ", "بنية تقنية", "توثيق API (Swagger)"],
          ar: "المنصة ليست فكرة على الورق، بل منشورة وتعمل الآن. ندعوكم لمسح رمز QR وفتح coworking-pass-sa.vercel.app من جوالاتكم لتصفّح المساحات والباقات بالعربية أو الإنجليزية أثناء العرض. بُنيت بـ Next.js وTypeScript مع Prisma ORM وقاعدة بيانات Neon PostgreSQL، ومنشورة على Vercel. ولمن يهتم بالجانب التقني، نقاط النهاية موثّقة في صفحة Swagger تفاعلية على /api-doc.",
          en: "This is not a concept: the platform is deployed and live. Please scan the QR code and open coworking-pass-sa.vercel.app on your phone to browse spaces and plans in Arabic or English during the talk. It is built with Next.js and TypeScript, Prisma ORM and a Neon PostgreSQL database, deployed on Vercel. For the technical reviewers, the backend endpoints are documented in an interactive Swagger page at /api-doc."
        }
      ]
    },
    {
      title: "الفريق",
      beats: [
        {
          scene: 'finale',
          headline: "فريق مشروع متكأ",
          accent: "شكراً لحسن استماعكم · نرحب بأسئلتكم",
          chips: ["أنس الغامدي", "محمد القرشي", "عبدالله مالكي"],
          submeta: "شركة وادي مكة للتقنية · Wadi Makkah Company for Technology",
          ar: "ختاماً، يشكركم فريق مشروع متكأ: أنس الغامدي، ومحمد القرشي، وعبدالله مالكي من شركة وادي مكة للتقنية. انتقلنا بمتكأ من فكرة منتج ونموذج عمل إلى منصة منشورة تعمل فعلياً. شكراً لحسن استماعكم، ويسعدنا الآن الإجابة عن أسئلتكم وملاحظاتكم.",
          en: "To close, the Muttaka team: Anas Alghamdi, Mohammed Al-Qurashi and Abdullah Malki, from Wadi Makkah Company for Technology. We took Muttaka from a product idea and business model to a live, deployed platform. Thank you for listening; we are happy to take your questions and feedback."
        }
      ]
    }
  ],
  // Wording that appears inside the 3D scenes
  cities: { riyadh: 'الرياض', jeddah: 'جدة', makkah: 'مكة المكرمة', dammam: 'الدمام' },
  photoTag: 'سعة قائمة تنتظر من يراها',
  network: ['B2B', 'Muttaka', 'B2C'],
  market: {
    title: 'مقارنة النموذج التشغيلي', badge: 'B2B2C Aggregator',
    head: ['المعيار', 'المزوّد التقليدي', 'منصة متكأ'],
    rows: [
      ['حرية المواقع', 'مقر واحد مقيّد', 'شبكة شركاء في عدة مدن'],
      ['المرونة والعقود', 'عقود طويلة والتزام ثابت', 'يومي · شهري · سنوي + Pass'],
      ['الاسترداد المالي', 'إجراءات بنكية مطوّلة', 'استرداد فوري للمحفظة'],
      ['حسابات الشركات', 'تفاوض وفواتير متفرقة', 'محفظة شركات مشتركة موحّدة']
    ],
    revenue: [
      ['الحجز المباشر', 'مكاتب وقاعات عند الطلب'],
      ['Universal Pass', 'اشتراكات أفراد وشركات'],
      ['باقات الساعات', 'قاعات الاجتماعات والمسارح']
    ]
  },
  site: 'coworking-pass-sa.vercel.app',
  qr: {
    badge: 'امسح الرمز لتجربة المنصة الآن',
    url: 'https://coworking-pass-sa.vercel.app',
    sub: 'API Docs · coworking-pass-backend.vercel.app/api-doc'
  }
};
